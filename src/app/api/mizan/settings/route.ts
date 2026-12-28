import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest) {
  const apiUrl = (process.env.MIZAN_API_URL || "http://138.2.158.153:8090").replace(/\/$/, "");
  const secret = process.env.MIZAN_API_SECRET || "";

  try {
    const body = await request.json();
    const { business_id, ...updates } = body;
    if (!business_id) {
      return NextResponse.json({ error: "business_id مطلوب" }, { status: 400 });
    }
    const res = await fetch(`${apiUrl}/api/v1/business/${business_id}/settings`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-mizan-secret": secret,
      },
      body: JSON.stringify(updates),
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: "تعذر تحديث إعدادات المنشأة", details: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }
}