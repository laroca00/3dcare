// Kept apart from config.ts so client code can list the languages without
// pulling every dictionary into the browser bundle.
export const locales = ["en", "tr", "sr"] as const;
export type Locale = (typeof locales)[number];

/** Each language's name in that language, for the language switcher. */
export const languageNames: Record<Locale, string> = { en: "English", tr: "Türkçe", sr: "Srpski" };
