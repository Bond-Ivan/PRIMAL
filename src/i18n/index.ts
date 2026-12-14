import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

export type Locale = "en" | "ru" | "zh-Hans";
export type Section = keyof typeof en;
export type TranslationKey = { [S in Section]: keyof (typeof en)[S] }[Section];
export const supportedLocales: readonly Locale[] = ["en", "ru", "zh-Hans"];
const stored = (() => {
  try {
    return localStorage.getItem("primal-language");
  } catch {
    return null;
  }
})();
export const initialLocale: Locale = supportedLocales.includes(stored as Locale)
  ? (stored as Locale)
  : "en";

const flatten = (sections: Record<string, Record<string, string>>) =>
  Object.assign({}, ...Object.values(sections));

void i18n.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  supportedLngs: supportedLocales,
  resources: {
    en: { translation: flatten(en) },
  },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  initAsync: false,
  returnNull: false,
});

const loaders = {
  ru: () => import("./locales/ru.json"),
  "zh-Hans": () => import("./locales/zh-Hans.json"),
};
const pending = new Map<Locale, Promise<void>>();

export async function ensureLocale(language: Locale) {
  if (language === "en" || i18n.hasResourceBundle(language, "translation"))
    return;
  let request = pending.get(language);
  if (!request) {
    request = loaders[language]().then(({ default: sections }) => {
      i18n.addResourceBundle(language, "translation", flatten(sections));
    });
    pending.set(language, request);
  }
  try {
    await request;
  } catch (error) {
    pending.delete(language);
    throw error;
  }
}

let latestSwitch = 0;
export async function changeLocale(language: Locale) {
  const request = ++latestSwitch;
  await ensureLocale(language);
  if (request === latestSwitch) await i18n.changeLanguage(language);
}

// Defer the first React render until a persisted language is ready.
export const localeReady = changeLocale(initialLocale).catch(() =>
  i18n.changeLanguage("en"),
);

export const locale = () => i18n.language as Locale;
export const translate = (english: string) =>
  i18n.t(english, { defaultValue: english });
export const formatNumber = (
  value: number,
  options?: Intl.NumberFormatOptions,
) => new Intl.NumberFormat(locale(), options).format(value);
export default i18n;
