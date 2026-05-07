import type { RenderContext } from '../../types.js';
import { resolveSessionCost, formatCost } from '../../cost.js';
import { t } from '../../i18n/index.js';
import { green, yellow, red, RESET } from '../colors.js';

export function renderCostEstimate(ctx: RenderContext): string | null {
  if (ctx.config?.display?.showCost !== true) {
    return null;
  }

  const cost = resolveSessionCost(ctx.stdin, ctx.transcript.sessionTokens, ctx.config?.pricing);
  if (!cost) {
    return null;
  }

  const labelKey = cost.source === 'native' ? 'label.cost' : 'label.estimatedCost';
  const text = `${t(labelKey)} ${formatCost(cost.totalUsd, cost.currency)}`;

  let color: (s: string) => string;
  if (cost.totalUsd <= 5) {
    color = green;
  } else if (cost.totalUsd <= 10) {
    color = yellow;
  } else {
    color = red;
  }

  return `${color(text)}${RESET}`;
}
