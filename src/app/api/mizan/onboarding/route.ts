import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const apiUrl = (process.env.MIZAN_API_URL || "http://138.2.158.153:8090").replace(/\/$/, "");
  const secret = process.env.MIZAN_API_SECRET || "";

  try {
    const body = await request.json();
    const res = await fetch(`${apiUrl}/api/v1/onboarding/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-mizan-secret": secret,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: "تعذر إنشاء الحساب عبر الخادم", details: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }
}