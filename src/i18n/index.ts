import type { Language, MessageKey, Messages } from "./types.js";
import { en, toolNames as enToolNames } from "./en.js";
import { zh, toolNames as zhToolNames } from "./zh.js";

export type { Language, MessageKey, Messages };

const locales: Record<Language, Messages> = { en, zh };
const toolNameLocales: Record<Language, Record<string, string>> = {
  en: enToolNames,
  zh: zhToolNames,
};

let currentLanguage: Language = "en";

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(key: MessageKey): string {
  return locales[currentLanguage][key] ?? locales.en[key] ?? key;
}

export function tn(name: string): string {
  return toolNameLocales[currentLanguage][name] ?? name;
}

export function fm(key: "format.more", n: number): string {
  return t(key).replace("{n}", String(n));
}
