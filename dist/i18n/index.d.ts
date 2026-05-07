import type { Language, MessageKey, Messages } from "./types.js";
export type { Language, MessageKey, Messages };
export declare function setLanguage(lang: Language): void;
export declare function getLanguage(): Language;
export declare function t(key: MessageKey): string;
export declare function tn(name: string): string;
export declare function fm(key: "format.more", n: number): string;
//# sourceMappingURL=index.d.ts.map