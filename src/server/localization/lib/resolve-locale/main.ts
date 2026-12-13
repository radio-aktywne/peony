import type { ResolveLocaleInput, ResolveLocaleOutput } from "./types";

import { getAcceptedLocales } from "../../../../common/localization/lib/get-accepted-locales";
import { getSupportedLocale } from "../../../../common/localization/lib/get-supported-locale";
import { resolveUser } from "../../../identity/lib/resolve-user";
import { state } from "../../../state/vars/state";

export async function resolveLocale({
  headers,
}: ResolveLocaleInput): Promise<ResolveLocaleOutput> {
  const { user } = await resolveUser({ headers: headers });

  const preferred = user?.traits.locales?.preferred;
  const { locales: accepted } = getAcceptedLocales({ headers: headers });

  const locales = preferred ? [preferred, ...accepted] : accepted;
  const { locale } = getSupportedLocale({
    fallback: state.current.config.localization.locales.default,
    locales: locales,
  });

  return { locale: locale };
}
