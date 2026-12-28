import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { business_id, ...updates } = body;
  const guard = await verifyBusinessAccess(business_id, request.headers.get("authorization"), { allowDemo: false });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/business/${business_id}/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-mizan-secret": secret },
      body: JSON.stringify(updates),
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر تحديث الإعدادات", details: String(err) }, { status: 502 });
  }
}