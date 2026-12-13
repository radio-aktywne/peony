import type { SupportedLocale } from "../../../../common/localization/types";

export type ResolveLocaleInput = {
  headers: Headers;
};

export type ResolveLocaleOutput = {
  locale: SupportedLocale;
};
