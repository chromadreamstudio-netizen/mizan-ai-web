import { NextRequest, NextResponse } from "next/server";
import { getApiConfig } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const { apiUrl, secret } = getApiConfig();
  try {
    const res = await fetch(`${apiUrl}/api/v1/auth/my-businesses`, {
      headers: { "x-mizan-secret": secret, Authorization: auth },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: "تعذر جلب منشآتك", details: String(err) }, { status: 502 });
  }
}