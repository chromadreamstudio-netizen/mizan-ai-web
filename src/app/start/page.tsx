"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowLeft, ArrowRight, Building2, CheckCircle2, Lock, ShieldCheck, Smartphone,
} from "lucide-react";
import { COUNTRY_LIST, getCountryProfile } from "@/config/countries";

const DIAL_CODES: Record<string, string> = {
  TR: "90", SA: "966", IQ: "964", AE: "971", EG: "20", SY: "963", KW: "965",
  QA: "974", BH: "973", OM: "968", JO: "962", LB: "961", PS: "970", MA: "212",
  DZ: "213", TN: "216", LY: "218", YE: "967", SD: "249", MR: "222", SO: "252",
  DJ: "253", KM: "269",
};

function normalizeWhatsapp(raw: string, countryCode: string): string {
  let digits = (raw || "").replace(/\D+/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  const dial = DIAL_CODES[countryCode.toUpperCase()] || "";
  if (dial && digits.startsWith("0")) return dial + digits.slice(1);
  if (dial && !digits.startsWith(dial) && digits.length <= 10) return dial + digits;
  return digits;
}

function getSupabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );
}

function StartContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "login" ? "login" : "register";
  const isSetupOnly = searchParams.get("step") === "setup";

  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [googleToken, setGoogleToken] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("restaurant");
  const [countryCode, setCountryCode] = useState("TR");

  const [monthlyRent, setMonthlyRent] = useState("");
  const [monthlyPayroll, setMonthlyPayroll] = useState("");
  const [monthlyOverhead, setMonthlyOverhead] = useState("");
  const [ownerSalary, setOwnerSalary] = useState("");
  const [cashReserve, setCashReserve] = useState("");
  const [ownerWhatsapp, setOwnerWhatsapp] = useState("");
  const [cashierName, setCashierName] = useState("");
  const [cashierWhatsapp, setCashierWhatsapp] = useState("");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)mizan_country=([^;]+)/);
    if (match?.[1]) setCountryCode(match[1].toUpperCase());

    if (isSetupOnly) {
      getSupabaseBrowser().auth.getSession().then(({ data }) => {
        if (data.session?.access_token) {
          setGoogleToken(data.session.access_token);
          const metaName = data.session.user.user_metadata?.full_name || data.session.user.user_metadata?.name || "";
          if (metaName) setOwnerName(metaName);
        }
      });
    }
  }, [isSetupOnly]);

  const country = getCountryProfile(countryCode);
  const dialHint = DIAL_CODES[country.code] || "90";

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    setError("");
    try {
      const { error: oauthErr } = await getSupabaseBrowser().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (oauthErr) setError("تعذر بدء الدخول بحساب Google. حاول مجدداً.");
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setInfoMsg("");
    if (!email.trim()) {
      setError("أدخل بريدك الإلكتروني أولاً ثم اضغط «نسيت كلمة المرور».");
      return;
    }
    const { error: resetErr } = await getSupabaseBrowser().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/start?mode=login`,
    });
    if (resetErr) setError("تعذر إرسال رابط الاستعادة؛ تحقق من صحة البريد الإلكتروني.");
    else setInfoMsg("✅ تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.");
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfoMsg("");
    try {
      const { data, error: authErr } = await getSupabaseBrowser().auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (authErr || !data.session) {
        setError("بيانات الدخول غير صحيحة؛ تأكد من البريد الإلكتروني وكلمة المرور.");
        return;
      }
      const res = await fetch("/api/mizan/my-businesses", {
        headers: { Authorization: `Bearer ${data.session.access_token}` },
      });
      const json = await res.json();
      if (json.businesses?.length > 0) {
        router.push(`/dashboard?biz=${json.businesses[0].id}`);
      } else {
        setGoogleToken(data.session.access_token);
        setMode("register");
        setStep(1);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleNextFromStep1() {
    setError("");
    if (!ownerName.trim() || !businessName.trim()) {
      setError("يرجى إدخال اسم المالك واسم المشروع للمتابعة.");
      return;
    }
    if (!googleToken) {
      if (!email.trim() || !email.includes("@")) {
        setError("يرجى إدخال بريد إلكتروني صحيح.");
        return;
      }
      if (password.length < 6) {
        setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
        return;
      }
    }
    setStep(2);
  }

  async function handleFinalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const payload = {
      owner_name: ownerName.trim(),
      business_name: businessName.trim(),
      business_type: businessType,
      country_code: country.code,
      base_currency: country.currencyCode,
      dual_usd_tracking: country.dualUsdTracking,
      vat_rate: country.defaultVatRate,
      labor_load_factor: country.laborLoadFactor,
      monthly_rent: Number(monthlyRent || 0),
      monthly_fixed_overhead: Number(monthlyOverhead || 0),
      monthly_payroll_base: Number(monthlyPayroll || 0),
      owner_monthly_salary: Number(ownerSalary || 0),
      current_cash_reserve: Number(cashReserve || 0),
      whatsapp_owner_phone: normalizeWhatsapp(ownerWhatsapp, country.code),
      cashier_name: cashierName.trim(),
      cashier_whatsapp_phone: normalizeWhatsapp(cashierWhatsapp, country.code),
    };

    try {
      if (googleToken) {
        const res = await fetch("/api/mizan/setup-business", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${googleToken}` },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.detail || json.error || "تعذر تأسيس المنشأة.");
          return;
        }
        router.push(`/dashboard?biz=${json.business_id}`);
        return;
      }

      const res = await fetch("/api/mizan/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password, ...payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.detail || json.error || "تعذر إنشاء الحساب.");
        return;
      }
      await getSupabaseBrowser().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      router.push(`/dashboard?biz=${json.business_id}`);
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link href="/" className="h-9 w-32 overflow-hidden rounded-lg border border-slate-800 bg-[#050b18]">
            <img src="/logo.jpg" alt="Mizan AI" className="h-full w-full object-cover object-center scale-125" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white">
            <ArrowRight className="h-3.5 w-3.5" />
            الرئيسية
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-8 shadow-2xl">
          {!googleToken && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="mb-5 flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-extrabold text-slate-950 hover:bg-slate-100 transition disabled:opacity-60"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
                  <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z" />
                  <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
                </svg>
                {googleLoading ? "جاري التحويل إلى Google..." : "المتابعة بحساب Google بضغطة واحدة"}
              </button>

              <div className="mb-5 flex items-center gap-3 text-xs text-slate-500">
                <div className="h-px flex-1 bg-slate-800" />
                <span>أو عبر البريد الإلكتروني</span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <div className="mb-6 flex gap-2 rounded-xl bg-slate-950 p-1.5">
                <button type="button" onClick={() => { setMode("register"); setError(""); setInfoMsg(""); }} className={`flex-1 rounded-lg py-2.5 text-xs font-extrabold transition ${mode === "register" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"}`}>
                  حساب جديد (14 يوماً مجاناً)
                </button>
                <button type="button" onClick={() => { setMode("login"); setError(""); setInfoMsg(""); }} className={`flex-1 rounded-lg py-2.5 text-xs font-extrabold transition ${mode === "login" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"}`}>
                  تسجيل الدخول
                </button>
              </div>
            </>
          )}

          {googleToken && (
            <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-bold text-emerald-300">
              ✅ تم توثيق حسابك عبر Google! أكمل 3 خطوات سريعة لتشغيل مديرك المالي.
            </div>
          )}

          {error && <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs font-bold text-rose-300">❌ {error}</div>}
          {infoMsg && <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs font-bold text-emerald-300">{infoMsg}</div>}

          {mode === "login" && !googleToken ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block space-y-1.5 text-xs">
                <span className="text-slate-300">البريد الإلكتروني</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@restaurant.com" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white" />
              </label>
              <label className="block space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">كلمة المرور</span>
                  <button type="button" onClick={handleForgotPassword} className="text-[11px] font-bold text-emerald-400 hover:underline">
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white" />
              </label>
              <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                {loading ? "جاري الدخول..." : "دخول إلى لوحة المدير المالي"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} className="space-y-5">
              {/* شريط التقدم المريح من 3 خطوات */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold">
                  <span className="text-emerald-400">الخطوة {step} من 3</span>
                  <span className="text-slate-400">
                    {step === 1 ? "هوية المشروع (20 ثانية)" : step === 2 ? "المصاريف التقريبية (اختياري)" : "ربط واتساب الصوتي"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className={`h-1.5 rounded-full transition-all ${step >= n ? "bg-emerald-500" : "bg-slate-800"}`} />
                  ))}
                </div>
              </div>

              {step === 1 && (
                <div className="space-y-3.5 text-xs">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                    <Building2 className="h-4 w-4 text-emerald-400" />
                    1. عرّفنا على مشروعك
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1"><span className="text-slate-300">اسم المالك</span><input required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="مثال: أحمد العلي" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1"><span className="text-slate-300">اسم المشروع / المطعم</span><input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="مثال: مطعم الشام" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1">
                      <span className="text-slate-300">الدولة والعملة</span>
                      <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white">
                        {COUNTRY_LIST.map((c) => (<option key={c.code} value={c.code}>{c.flag} {c.nameAr} ({c.currencyCode} • ضريبة {c.defaultVatRate}%)</option>))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-300">نوع النشاط</span>
                      <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white">
                        <option value="restaurant">مطعم / كافيه / حلويات</option>
                        <option value="retail">متجر / سوبرماركت / تجزئة</option>
                        <option value="clinic">عيادة / مركز تجميل / صيدلية</option>
                        <option value="workshop">ورشة / مصنع صغير</option>
                      </select>
                    </label>
                    {!googleToken && (
                      <>
                        <label className="space-y-1"><span className="text-slate-300">البريد الإلكتروني</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@domain.com" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                        <label className="space-y-1"><span className="text-slate-300">كلمة المرور (6 أحرف+)</span><input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                      </>
                    )}
                  </div>
                  <button type="button" onClick={handleNextFromStep1} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400">
                    التالي: المصاريف الثابتة
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 text-xs">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <ShieldCheck className="h-4 w-4 text-amber-400" />
                      2. مصاريفك الشهرية التقريبية ({country.currencyCode})
                    </h2>
                    <p className="mt-1 text-[11px] text-slate-400">أرقام تقريبية تكفي لحساب نقطة التعادل؛ يمكنك تعديلها أو تخطيها الآن.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1"><span className="text-slate-300">الإيجار الشهري</span><input type="number" placeholder="0" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1"><span className="text-slate-300">إجمالي الرواتب</span><input type="number" placeholder="0" value={monthlyPayroll} onChange={(e) => setMonthlyPayroll(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1"><span className="text-slate-300">فواتير ثابتة (كهرباء/غاز)</span><input type="number" placeholder="0" value={monthlyOverhead} onChange={(e) => setMonthlyOverhead(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1"><span className="text-slate-300">راتبك الشخصي الشهري</span><input type="number" placeholder="0" value={ownerSalary} onChange={(e) => setOwnerSalary(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <label className="space-y-1 sm:col-span-2"><span className="text-slate-300">الكاش الاحتياطي بالخزنة حالياً</span><input type="number" placeholder="0" value={cashReserve} onChange={(e) => setCashReserve(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs font-bold text-slate-300">
                      السابق
                    </button>
                    <button type="button" onClick={() => setStep(3)} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400">
                      التالي: ربط واتساب الصوتي
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4 text-xs">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Smartphone className="h-4 w-4 text-sky-400" />
                      3. فعّل واتساب Mizan CFO (نضيف رمز +{dialHint} تلقائياً)
                    </h2>
                    <p className="mt-1 text-[11px] text-slate-400">أرسل صور الفواتير أو رسائل صوتية على واتساب — رقم الكاشير معزول 100% عن أرباحك.</p>
                  </div>
                  <div className="space-y-3">
                    <label className="block space-y-1"><span className="text-slate-300">رقم واتساب المالك (لتلقي التقارير والأرباح)</span><input value={ownerWhatsapp} onChange={(e) => setOwnerWhatsapp(e.target.value)} placeholder={`05... أو ${dialHint}5...`} dir="ltr" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1"><span className="text-slate-300">اسم الكاشير (اختياري)</span><input value={cashierName} onChange={(e) => setCashierName(e.target.value)} placeholder="مسؤول المشتريات" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                      <label className="space-y-1"><span className="text-slate-300">واتساب الكاشير (إدخال فقط)</span><input value={cashierWhatsapp} onChange={(e) => setCashierWhatsapp(e.target.value)} placeholder="لا يرى الأرباح" dir="ltr" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs font-bold text-slate-300">
                      السابق
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                      <CheckCircle2 className="h-5 w-5" />
                      {loading ? "جاري تجهيز حسابك..." : "افتح لوحة المدير المالي الآن"}
                    </button>
                  </div>
                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />
                    درع الخصوصية 100%: بياناتك مشفّرة ومعزولة ولا ترتبط بأي جهة ضريبية — لا يراها أحد غيرك.
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StartPage() {
  return <Suspense fallback={<div className="min-h-screen bg-slate-950" />}><StartContent /></Suspense>;
}