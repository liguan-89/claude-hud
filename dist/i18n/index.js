import { en, toolNames as enToolNames } from "./en.js";
import { zh, toolNames as zhToolNames } from "./zh.js";
const locales = { en, zh };
const toolNameLocales = {
    en: enToolNames,
    zh: zhToolNames,
};
let currentLanguage = "en";
export function setLanguage(lang) {
    currentLanguage = lang;
}
export function getLanguage() {
    return currentLanguage;
}
export function t(key) {
    return locales[currentLanguage][key] ?? locales.en[key] ?? key;
}
export function tn(name) {
    return toolNameLocales[currentLanguage][name] ?? name;
}
export function fm(key, n) {
    return t(key).replace("{n}", String(n));
}
//# sourceMappingURL=index.js.map