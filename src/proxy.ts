import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COUNTRIES, DEFAULT_COUNTRY_CODE } from "@/config/countries";

export const COUNTRY_COOKIE_NAME = "mizan_country";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  // 1. تغيير الدولة عبر الرابط للاختبار أو الحملات (مثلاً: ?country=SA)
  const queryCountry = request.nextUrl.searchParams.get("country")?.toUpperCase();
  if (queryCountry && COUNTRIES[queryCountry]) {
    response.cookies.set(COUNTRY_COOKIE_NAME, queryCountry, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    response.headers.set("x-mizan-country", queryCountry);
    return response;
  }

  // 2. احترام اختيار المستخدم اليدوي السابق (صمام أمان الـ VPN)
  const savedCookie = request.cookies.get(COUNTRY_COOKIE_NAME)?.value?.toUpperCase();
  if (savedCookie && COUNTRIES[savedCookie]) {
    response.headers.set("x-mizan-country", savedCookie);
    return response;
  }

  // 3. الكشف الجغرافي التلقائي من خوادم Vercel أو Cloudflare
  const geoCountry = (
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    DEFAULT_COUNTRY_CODE
  ).toUpperCase();

  const resolvedCountry = COUNTRIES[geoCountry] ? geoCountry : "INTL";

  response.cookies.set(COUNTRY_COOKIE_NAME, resolvedCountry, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
  });
  response.headers.set("x-mizan-country", resolvedCountry);

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};