import { createClient } from "@supabase/supabase-js";

export const DEMO_BUSINESS_IDS = new Set([
  "11111111-1111-4111-8111-111111111101",
  "11111111-1111-4111-8111-111111111102",
]);

export function getApiConfig() {
  return {
    apiUrl: (process.env.MIZAN_API_URL || "http://138.2.158.153:8090").replace(/\/$/, ""),
    secret: process.env.MIZAN_API_SECRET || "",
  };
}

export async function verifyBusinessAccess(
  businessId: string,
  authHeader: string | null,
  options: { allowDemo: boolean }
): Promise<{ ok: boolean; status: number; error?: string; isDemo?: boolean }> {
  if (!businessId) {
    return { ok: false, status: 400, error: "معرّف المنشأة مطلوب" };
  }

  if (DEMO_BUSINESS_IDS.has(businessId)) {
    if (!options.allowDemo) {
      return { ok: false, status: 403, error: "هذا الإجراء غير متاح في الحساب التجريبي؛ افتح حسابك الخاص مجاناً." };
    }
    return { ok: true, status: 200, isDemo: true };
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "يرجى تسجيل الدخول أولاً للوصول إلى بيانات منشأتك." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const sbUser = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userErr } = await sbUser.auth.getUser();
  if (userErr || !userData?.user) {
    return { ok: false, status: 401, error: "انتهت جلسة الدخول، يرجى تسجيل الدخول مرة أخرى." };
  }

  // التحقق الفعلي عبر سياسة RLS: لا تُرجع الصف إلا إذا كان auth.uid() == owner_id
  const { data: biz, error: bizErr } = await sbUser
    .from("businesses")
    .select("id")
    .eq("id", businessId)
    .maybeSingle();

  if (bizErr || !biz) {
    return { ok: false, status: 403, error: "ليس لديك صلاحية الوصول إلى هذه المنشأة." };
  }

  return { ok: true, status: 200, isDemo: false };
}