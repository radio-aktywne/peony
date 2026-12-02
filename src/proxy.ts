import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { resolveUser } from "./server/identity/lib/resolve-user";

export async function proxy(request: NextRequest) {
  const { user } = await resolveUser({ headers: request.headers });

  const preferredLocale = user?.traits.locales?.preferred;
  const acceptLanguage = request.headers.get("accept-language");

  if (!preferredLocale) return NextResponse.next();

  const headers = new Headers({
    ...Object.fromEntries(request.headers),
    "accept-language": acceptLanguage
      ? `${preferredLocale}, ${acceptLanguage}`
      : preferredLocale,
  });

  return NextResponse.next({ request: { headers: headers } });
}

export const config = {
  // Skip file routes to allow larger uploads
  matcher: ["/((?!api/(?:audio|images)(?:/|$)).*)"],
};
