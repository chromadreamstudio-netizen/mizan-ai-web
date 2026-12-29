import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  const incomingForm = await request.formData();
  const bizId = String(incomingForm.get("business_id") || "");
  const guard = await verifyBusinessAccess(bizId, request.headers.get("authorization"), { allowDemo: true });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { apiUrl, secret } = getApiConfig();
  const endpoint = guard.isDemo ? "/api/v1/invoices/parse-preview" : "/api/v1/invoices/parse";

  try {
    const res = await fetch(`${apiUrl}${endpoint}`, {
      method: "POST",
      headers: { "x-mizan-secret": secret },
      body: incomingForm,
      signal: AbortSignal.timeout(45000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر تحليل الفاتورة", details: String(err) }, { status: 502 });
  }
}