import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const guard = await verifyBusinessAccess(body.business_id, request.headers.get("authorization"), { allowDemo: false });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/sales/daily`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-mizan-secret": secret },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر حفظ إغلاق المبيعات", details: String(err) }, { status: 502 });
  }
}