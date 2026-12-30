import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

const ALLOWED_PERIODS = new Set(["7d", "30d", "90d", "365d"]);

export async function GET(request: NextRequest) {
  const bizId = request.nextUrl.searchParams.get("biz") || "";
  const rawPeriod = (request.nextUrl.searchParams.get("period") || "30d").toLowerCase();
  const period = ALLOWED_PERIODS.has(rawPeriod) ? rawPeriod : "30d";

  const guard = await verifyBusinessAccess(bizId, request.headers.get("authorization"), { allowDemo: true });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/business/${bizId}/overview?period=${period}`, {
      headers: { "x-mizan-secret": secret },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر الاتصال بمحرك Mizan AI", details: String(err) }, { status: 502 });
  }
}