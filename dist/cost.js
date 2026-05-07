import { isBedrockModelId, isVertexModelId } from './stdin.js';
const TOKENS_PER_MILLION = 1_000_000;
const CACHE_WRITE_MULTIPLIER = 1.25;
const CACHE_READ_MULTIPLIER = 0.1;
const CNY_PER_USD = 7.25;
// Patterns are tried in order; the first match wins. Families with more specific
// model lines (Haiku 4.x differs from Haiku 3.5) must come before any broader
// fallback patterns to avoid silent under-pricing.
const ANTHROPIC_MODEL_PRICING = [
    { pattern: /\bopus 4(?: \d+)?\b/i, pricing: { inputUsdPerMillion: 15, outputUsdPerMillion: 75 } },
    { pattern: /\bsonnet 4(?: \d+)?\b/i, pricing: { inputUsdPerMillion: 3, outputUsdPerMillion: 15 } },
    { pattern: /\bsonnet 3 7\b/i, pricing: { inputUsdPerMillion: 3, outputUsdPerMillion: 15 } },
    { pattern: /\bsonnet 3 5\b/i, pricing: { inputUsdPerMillion: 3, outputUsdPerMillion: 15 } },
    { pattern: /\bhaiku 4(?: \d+)?\b/i, pricing: { inputUsdPerMillion: 1, outputUsdPerMillion: 5 } },
    { pattern: /\bhaiku 3 5\b/i, pricing: { inputUsdPerMillion: 0.8, outputUsdPerMillion: 4 } },
    // Enterprise plan aliases (e.g. opusplan, sonnetplan, haikuplan)
    { pattern: /\bopusplan\b/i, pricing: { inputUsdPerMillion: 15, outputUsdPerMillion: 75 } },
    { pattern: /\bsonnetplan\b/i, pricing: { inputUsdPerMillion: 3, outputUsdPerMillion: 15 } },
    { pattern: /\bhaikuplan\b/i, pricing: { inputUsdPerMillion: 0.8, outputUsdPerMillion: 4 } },
];
// DeepSeek V4 pricing in CNY per million tokens.
// Source: https://api-docs.deepseek.com/zh-cn/quick_start/pricing
const DEEPSEEK_PRICING_PRESETS = {
    'deepseek-v4-pro': {
        inputUsdPerMillion: 3, // ¥3/M 缓存未命中（2.5折促销至 2026-05-31）
        cacheReadUsdPerMillion: 0.025, // ¥0.025/M 缓存命中
        cacheWriteUsdPerMillion: 3, // ¥3/M 缓存写入（同未命中价）
        outputUsdPerMillion: 6, // ¥6/M
    },
    'deepseek-v4-flash': {
        inputUsdPerMillion: 1, // ¥1/M 缓存未命中
        cacheReadUsdPerMillion: 0.02, // ¥0.02/M 缓存命中
        cacheWriteUsdPerMillion: 1, // ¥1/M 缓存写入
        outputUsdPerMillion: 2, // ¥2/M
    },
};
function getConfiguredPricing(pricingConfig) {
    if (!pricingConfig)
        return null;
    if (pricingConfig.provider && pricingConfig.provider !== 'custom') {
        const preset = DEEPSEEK_PRICING_PRESETS[pricingConfig.provider];
        const inputPrice = pricingConfig.inputUsdPerMillion ?? preset.inputUsdPerMillion;
        const cacheReadPrice = pricingConfig.cacheReadUsdPerMillion ?? preset.cacheReadUsdPerMillion;
        const cacheWritePrice = pricingConfig.cacheWriteUsdPerMillion ?? preset.cacheWriteUsdPerMillion;
        const outputPrice = pricingConfig.outputUsdPerMillion ?? preset.outputUsdPerMillion;
        const toUsd = pricingConfig.currency === 'usd';
        return {
            inputUsdPerMillion: toUsd ? inputPrice / CNY_PER_USD : inputPrice,
            cacheReadUsdPerMillion: toUsd ? cacheReadPrice / CNY_PER_USD : cacheReadPrice,
            cacheWriteUsdPerMillion: toUsd ? cacheWritePrice / CNY_PER_USD : cacheWritePrice,
            outputUsdPerMillion: toUsd ? outputPrice / CNY_PER_USD : outputPrice,
        };
    }
    // Custom pricing: must have input + output rates
    if (pricingConfig.inputUsdPerMillion !== undefined && pricingConfig.outputUsdPerMillion !== undefined) {
        return {
            inputUsdPerMillion: pricingConfig.inputUsdPerMillion,
            cacheReadUsdPerMillion: pricingConfig.cacheReadUsdPerMillion
                ?? pricingConfig.inputUsdPerMillion * CACHE_READ_MULTIPLIER,
            cacheWriteUsdPerMillion: pricingConfig.cacheWriteUsdPerMillion
                ?? pricingConfig.inputUsdPerMillion * CACHE_WRITE_MULTIPLIER,
            outputUsdPerMillion: pricingConfig.outputUsdPerMillion,
        };
    }
    return null;
}
function normalizeModelName(modelName) {
    return modelName
        .toLowerCase()
        .replace(/^claude\s+/, '')
        .replace(/\([^)]*\)/g, ' ')
        .replace(/[._-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
function matchAnthropicPricing(modelName) {
    const normalized = normalizeModelName(modelName);
    for (const entry of ANTHROPIC_MODEL_PRICING) {
        if (entry.pattern.test(normalized)) {
            return entry.pricing;
        }
    }
    return null;
}
function calculateUsd(tokens, usdPerMillion) {
    return (tokens * usdPerMillion) / TOKENS_PER_MILLION;
}
function getAnthropicPricing(stdin) {
    const candidates = [
        stdin.model?.display_name?.trim(),
        stdin.model?.id?.trim(),
    ];
    for (const candidate of candidates) {
        if (!candidate)
            continue;
        const pricing = matchAnthropicPricing(candidate);
        if (pricing)
            return pricing;
    }
    return null;
}
export function estimateSessionCost(stdin, sessionTokens, pricingConfig) {
    if (!sessionTokens)
        return null;
    if (isBedrockModelId(stdin.model?.id))
        return null;
    if (isVertexModelId(stdin.model?.id))
        return null;
    const totalTokens = sessionTokens.inputTokens
        + sessionTokens.cacheCreationTokens
        + sessionTokens.cacheReadTokens
        + sessionTokens.outputTokens;
    if (totalTokens === 0)
        return null;
    // Use configured pricing when available (e.g., DeepSeek)
    const configuredPricing = getConfiguredPricing(pricingConfig);
    if (configuredPricing) {
        // inputTokens 包含 cacheReadTokens，需减去以避免重复计费
        const uncachedInputTokens = Math.max(0, sessionTokens.inputTokens - sessionTokens.cacheReadTokens);
        const inputUsd = calculateUsd(uncachedInputTokens, configuredPricing.inputUsdPerMillion);
        const cacheCreationUsd = calculateUsd(sessionTokens.cacheCreationTokens, configuredPricing.cacheWriteUsdPerMillion);
        const cacheReadUsd = calculateUsd(sessionTokens.cacheReadTokens, configuredPricing.cacheReadUsdPerMillion);
        const outputUsd = calculateUsd(sessionTokens.outputTokens, configuredPricing.outputUsdPerMillion);
        return {
            totalUsd: inputUsd + cacheCreationUsd + cacheReadUsd + outputUsd,
            inputUsd,
            cacheCreationUsd,
            cacheReadUsd,
            outputUsd,
        };
    }
    // Fall back to Anthropic model pricing
    const pricing = getAnthropicPricing(stdin);
    if (!pricing)
        return null;
    const uncachedInputTokens = Math.max(0, sessionTokens.inputTokens - sessionTokens.cacheReadTokens);
    const inputUsd = calculateUsd(uncachedInputTokens, pricing.inputUsdPerMillion);
    const cacheCreationUsd = calculateUsd(sessionTokens.cacheCreationTokens, pricing.inputUsdPerMillion * CACHE_WRITE_MULTIPLIER);
    const cacheReadUsd = calculateUsd(sessionTokens.cacheReadTokens, pricing.inputUsdPerMillion * CACHE_READ_MULTIPLIER);
    const outputUsd = calculateUsd(sessionTokens.outputTokens, pricing.outputUsdPerMillion);
    return {
        totalUsd: inputUsd + cacheCreationUsd + cacheReadUsd + outputUsd,
        inputUsd,
        cacheCreationUsd,
        cacheReadUsd,
        outputUsd,
    };
}
function getNativeCostUsd(stdin) {
    const nativeCost = stdin.cost?.total_cost_usd;
    if (typeof nativeCost !== 'number' || !Number.isFinite(nativeCost))
        return null;
    if (isBedrockModelId(stdin.model?.id))
        return null;
    if (isVertexModelId(stdin.model?.id))
        return null;
    return nativeCost;
}
export function resolveSessionCost(stdin, sessionTokens, pricingConfig) {
    // When pricing config is set, skip native cost (it reflects Anthropic rates, not the actual provider)
    if (pricingConfig) {
        const estimate = estimateSessionCost(stdin, sessionTokens, pricingConfig);
        if (!estimate)
            return null;
        return {
            totalUsd: estimate.totalUsd,
            source: 'estimate',
            currency: pricingConfig.currency,
        };
    }
    const nativeCostUsd = getNativeCostUsd(stdin);
    if (nativeCostUsd !== null) {
        return { totalUsd: nativeCostUsd, source: 'native' };
    }
    const estimate = estimateSessionCost(stdin, sessionTokens);
    if (!estimate)
        return null;
    return { totalUsd: estimate.totalUsd, source: 'estimate' };
}
export function formatCost(amount, currency) {
    if (currency === 'cny') {
        if (amount >= 1)
            return `¥${amount.toFixed(2)}`;
        return `¥${amount.toFixed(4)}`;
    }
    if (amount >= 1)
        return `$${amount.toFixed(2)}`;
    if (amount >= 0.1)
        return `$${amount.toFixed(3)}`;
    return `$${amount.toFixed(4)}`;
}
/** @deprecated Use formatCost instead */
export function formatUsd(amount) {
    return formatCost(amount, 'usd');
}
//# sourceMappingURL=cost.js.map