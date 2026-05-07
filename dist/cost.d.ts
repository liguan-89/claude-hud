import type { SessionTokenUsage, StdinData } from './types.js';
import type { HudPricingConfig, Currency } from './config.js';
export interface SessionCostEstimate {
    totalUsd: number;
    inputUsd: number;
    cacheCreationUsd: number;
    cacheReadUsd: number;
    outputUsd: number;
}
export interface SessionCostDisplay {
    totalUsd: number;
    source: 'native' | 'estimate';
    currency?: Currency;
}
export declare function estimateSessionCost(stdin: StdinData, sessionTokens: SessionTokenUsage | undefined, pricingConfig?: HudPricingConfig): SessionCostEstimate | null;
export declare function resolveSessionCost(stdin: StdinData, sessionTokens: SessionTokenUsage | undefined, pricingConfig?: HudPricingConfig): SessionCostDisplay | null;
export declare function formatCost(amount: number, currency?: Currency): string;
/** @deprecated Use formatCost instead */
export declare function formatUsd(amount: number): string;
//# sourceMappingURL=cost.d.ts.map