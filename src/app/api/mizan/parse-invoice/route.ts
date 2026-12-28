import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const apiUrl = (process.env.MIZAN_API_URL || "http://138.2.158.153:8090").replace(/\/$/, "");
  const secret = process.env.MIZAN_API_SECRET || "";

  try {
    const incomingForm = await request.formData();
    const res = await fetch(`${apiUrl}/api/v1/invoices/parse`, {
      method: "POST",
      headers: { "x-mizan-secret": secret },
      body: incomingForm,
      signal: AbortSignal.timeout(45000),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: "تعذر تحليل صورة الفاتورة", details: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }
}