import { NextRequest, NextResponse } from "next/server";
import { getApiConfig } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) {
    return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
  }
  const { apiUrl, secret } = getApiConfig();
  try {
    const body = await request.json();
    const res = await fetch(`${apiUrl}/api/v1/auth/setup-business`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-mizan-secret": secret, Authorization: auth },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر تأسيس المنشأة", details: String(err) }, { status: 502 });
  }
}