import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  const bizId = request.nextUrl.searchParams.get("biz") || "";
  const guard = await verifyBusinessAccess(bizId, request.headers.get("authorization"), { allowDemo: true });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/business/${bizId}/overview`, {
      headers: { "x-mizan-secret": secret },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر الاتصال بمحرك Mizan AI", details: String(err) }, { status: 502 });
  }
}