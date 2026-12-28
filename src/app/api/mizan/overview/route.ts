import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const bizId = request.nextUrl.searchParams.get("biz") || "11111111-1111-4111-8111-111111111101";
  const apiUrl = (process.env.MIZAN_API_URL || "http://138.2.158.153:8090").replace(/\/$/, "");
  const secret = process.env.MIZAN_API_SECRET || "";

  try {
    const res = await fetch(`${apiUrl}/api/v1/business/${bizId}/overview`, {
      headers: { "x-mizan-secret": secret },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.detail || "تعذر جلب البيانات من محرك Mizan AI" },
        { status: res.status }
      );
    }
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          "تعذر الاتصال بمحرك Oracle على المنفذ 8090. تأكد من تشغيل mizan-api وفتح المنفذ TCP 8090 في Oracle Cloud VCN.",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }
}