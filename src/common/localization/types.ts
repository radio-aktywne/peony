import type { Language } from "@payloadcms/translations";

export type PayloadLocaleData = Language;

export type LocaleData = {
  payload: PayloadLocaleData;
};

export type SupportedLocale = "en" | "pl";
