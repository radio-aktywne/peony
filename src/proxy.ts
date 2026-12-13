import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { resolveLocale } from "./server/localization/lib/resolve-locale";

export async function proxy(request: NextRequest) {
  const { locale } = await resolveLocale({ headers: request.headers });

  const headers = new Headers({
    ...Object.fromEntries(request.headers),
    "accept-language": locale,
  });

  return NextResponse.next({ request: { headers: headers } });
}

export const config = {
  // Skip file routes to allow larger uploads
  matcher: ["/((?!api/(?:audio|images)(?:/|$)).*)"],
};
