import type { RenderContext } from '../../types.js';
import { t } from '../../i18n/index.js';
import { label } from '../colors.js';

export function renderBalanceLine(ctx: RenderContext): string | null {
  if (ctx.config?.display?.showBalance !== true) return null;
  if (!ctx.balance) return null;

  const { isAvailable, totalBalance, currency } = ctx.balance;
  const amount = parseFloat(totalBalance);
  if (!Number.isFinite(amount)) return null;

  const formattedAmount = amount >= 1 ? amount.toFixed(2) : amount.toFixed(4);
  const symbol = currency === 'CNY' ? '¥' : '$';
  const indicator = isAvailable ? '' : ' ⚠️';

  return label(`${t('label.balance')} ${symbol}${formattedAmount}${indicator}`, ctx.config?.colors);
}
