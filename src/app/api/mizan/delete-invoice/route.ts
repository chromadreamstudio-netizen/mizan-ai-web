import { NextRequest, NextResponse } from "next/server";
import { getApiConfig, verifyBusinessAccess } from "@/lib/auth-server";

export async function DELETE(request: NextRequest) {
  const bizId = request.nextUrl.searchParams.get("biz") || "";
  const invoiceId = request.nextUrl.searchParams.get("id") || "";
  const guard = await verifyBusinessAccess(bizId, request.headers.get("authorization"), { allowDemo: false });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  if (!invoiceId) {
    return NextResponse.json({ error: "معرّف الفاتورة مطلوب" }, { status: 400 });
  }

  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/business/${bizId}/invoices/${invoiceId}`, {
      method: "DELETE",
      headers: { "x-mizan-secret": secret },
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر حذف الفاتورة", details: String(err) }, { status: 502 });
  }
}