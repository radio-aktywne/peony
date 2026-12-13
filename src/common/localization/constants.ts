import { en as enPayloadData } from "@payloadcms/translations/languages/en";
import { pl as plPayloadData } from "@payloadcms/translations/languages/pl";

import type { LocaleData, SupportedLocale } from "./types";

export const commonLocalizationConstants = {
  locales: {
    data: {
      en: {
        payload: enPayloadData,
      },
      pl: {
        payload: plPayloadData,
      },
    } satisfies { [Locale in SupportedLocale]: LocaleData },
    supported: ["en", "pl"] satisfies SupportedLocale[],
  },
} as const;
