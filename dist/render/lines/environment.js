import { label } from "../colors.js";
import { t } from "../../i18n/index.js";
export function renderEnvironmentLine(ctx) {
    const display = ctx.config?.display;
    const totalCounts = ctx.claudeMdCount + ctx.rulesCount + ctx.mcpCount + ctx.hooksCount;
    const threshold = display?.environmentThreshold ?? 0;
    const showCounts = display?.showConfigCounts !== false;
    const showOutputStyle = display?.showOutputStyle === true;
    const parts = [];
    if (showCounts && totalCounts >= threshold && totalCounts > 0) {
        if (ctx.claudeMdCount > 0) {
            parts.push(`${ctx.claudeMdCount} ${t("label.claudeMd")}`);
        }
        if (ctx.rulesCount > 0) {
            parts.push(`${ctx.rulesCount} ${t("label.rules")}`);
        }
        if (ctx.mcpCount > 0) {
            parts.push(`${ctx.mcpCount} ${t("label.mcps")}`);
        }
        if (ctx.hooksCount > 0) {
            parts.push(`${ctx.hooksCount} ${t("label.hooks")}`);
        }
    }
    if (showOutputStyle && ctx.outputStyle) {
        parts.push(`${t("label.outputStyle")}: ${ctx.outputStyle}`);
    }
    if (parts.length === 0) {
        return null;
    }
    return label(parts.join(" | "), ctx.config?.colors);
}
//# sourceMappingURL=environment.js.map