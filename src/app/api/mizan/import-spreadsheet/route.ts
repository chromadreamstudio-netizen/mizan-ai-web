import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const bizId = String(formData.get("business_id") || "");
    const guard = await verifyBusinessAccess(bizId, request.headers.get("authorization"), { allowDemo: false });
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status });
    }

    const { apiUrl, secret } = getApiConfig();
    const res = await fetch(`${apiUrl}/api/v1/import/spreadsheet`, {
      method: "POST",
      headers: { "x-mizan-secret": secret },
      body: formData,
      signal: AbortSignal.timeout(25000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر استيراد الملف حالياً.", details: String(err) }, { status: 502 });
  }
}