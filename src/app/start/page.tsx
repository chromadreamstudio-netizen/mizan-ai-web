"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ArrowRight, Building2, CheckCircle2, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { COUNTRY_LIST, getCountryProfile } from "@/config/countries";

function getSupabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );
}

export default function StartPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // بيانات التسجيل والدخول
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("restaurant");
  const [countryCode, setCountryCode] = useState("TR");

  // الثوابت المالية الأولية
  const [monthlyRent, setMonthlyRent] = useState("45000");
  const [monthlyPayroll, setMonthlyPayroll] = useState("90000");
  const [monthlyOverhead, setMonthlyOverhead] = useState("15000");
  const [ownerSalary, setOwnerSalary] = useState("30000");
  const [cashReserve, setCashReserve] = useState("150000");
  const [ownerWhatsapp, setOwnerWhatsapp] = useState("");
  const [cashierName, setCashierName] = useState("");
  const [cashierWhatsapp, setCashierWhatsapp] = useState("");

  const country = getCountryProfile(countryCode);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const sb = getSupabaseBrowser();
      const { data, error: authErr } = await sb.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (authErr || !data.user) {
        setError("بيانات الدخول غير صحيحة؛ تأكد من البريد الإلكتروني وكلمة المرور.");
        return;
      }
      const { data: bizList } = await sb
        .from("businesses")
        .select("id")
        .eq("owner_id", data.user.id)
        .limit(1);

      if (bizList && bizList[0]) {
        router.push(`/dashboard?biz=${bizList[0].id}`);
      } else {
        setError("تم تسجيل الدخول ولكن لا توجد منشأة مرتبطة بهذا الحساب بعد.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/mizan/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          owner_name: ownerName,
          business_name: businessName,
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
          whatsapp_owner_phone: ownerWhatsapp,
          cashier_name: cashierName,
          cashier_whatsapp_phone: cashierWhatsapp,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.detail || json.error || "تعذر إنشاء الحساب.");
        return;
      }

      // تسجيل دخول تلقائي للمالك ثم نقله مباشرة للوحة تحكمه الحقيقية
      const sb = getSupabaseBrowser();
      await sb.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      router.push(`/dashboard?biz=${json.business_id}`);
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            العودة للرئيسية
          </Link>
          <span className="text-sm font-extrabold text-emerald-400">Mizan AI — تجربة 14 يوماً مجاناً</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 flex gap-2 rounded-xl bg-slate-950 p-1.5">
            <button
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2.5 text-xs font-extrabold transition ${
                mode === "register" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              تأسيس منشأة جديدة (60 ثانية)
            </button>
            <button
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2.5 text-xs font-extrabold transition ${
                mode === "login" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              تسجيل الدخول لمنشأتك
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs font-bold text-rose-300">
              ❌ {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block space-y-1.5 text-xs">
                <span className="text-slate-300">البريد الإلكتروني</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@restaurant.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="text-slate-300">كلمة المرور</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white"
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                {loading ? "جاري الدخول..." : "دخول إلى لوحة المدير المالي"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              {/* بيانات المنشأة */}
              <div className="space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                  <Building2 className="h-4 w-4 text-emerald-400" />
                  1. بيانات حسابك ومنشأتك
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-300">اسم المالك</span>
                    <input
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="مثال: أحمد العلي"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">اسم المشروع / المطعم</span>
                    <input
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="مثال: مطعم الشام — بورصة"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">الدولة والعملة</span>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    >
                      {COUNTRY_LIST.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.nameAr} ({c.currencyCode} • ضريبة {c.defaultVatRate}%)
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">نوع النشاط</span>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    >
                      <option value="restaurant">مطعم / كافيه / حلويات</option>
                      <option value="retail">متجر / تجارة وتجزئة</option>
                      <option value="clinic">عيادة / مركز تجميل / صيدلية</option>
                      <option value="workshop">ورشة / مصنع صغير</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">البريد الإلكتروني</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@domain.com"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">كلمة المرور (6 أحرف+)</span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                </div>
              </div>

              {/* الثوابت المالية لحساب الصناديق الـ 4 */}
              <div className="space-y-3 border-t border-slate-800 pt-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                  <ShieldCheck className="h-4 w-4 text-amber-400" />
                  2. المصاريف الشهرية التقريبية بـ ({country.currencyCode})
                </h2>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-300">الإيجار الشهري</span>
                    <input
                      type="number"
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">إجمالي الرواتب الأساسية</span>
                    <input
                      type="number"
                      value={monthlyPayroll}
                      onChange={(e) => setMonthlyPayroll(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">كهرباء / غاز / ثابتة</span>
                    <input
                      type="number"
                      value={monthlyOverhead}
                      onChange={(e) => setMonthlyOverhead(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">راتبك الشخصي الشهري</span>
                    <input
                      type="number"
                      value={ownerSalary}
                      onChange={(e) => setOwnerSalary(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-slate-300">الكاش الاحتياطي الحالي (لحساب أيام الأمان)</span>
                    <input
                      type="number"
                      value={cashReserve}
                      onChange={(e) => setCashReserve(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                </div>
              </div>

              {/* ربط واتساب وعزل الصلاحيات */}
              <div className="space-y-3 border-t border-slate-800 pt-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                  <Smartphone className="h-4 w-4 text-sky-400" />
                  3. ربط واتساب وعزل صلاحيات الموظف (اختياري)
                </h2>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-300">واتساب المالك (بالرمز الدولي)</span>
                    <input
                      value={ownerWhatsapp}
                      onChange={(e) => setOwnerWhatsapp(e.target.value)}
                      placeholder="905XXXXXXXXX"
                      dir="ltr"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">اسم الكاشير / الموظف</span>
                    <input
                      value={cashierName}
                      onChange={(e) => setCashierName(e.target.value)}
                      placeholder="مسؤول المشتريات"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">واتساب الكاشير (إدخال فقط)</span>
                    <input
                      value={cashierWhatsapp}
                      onChange={(e) => setCashierWhatsapp(e.target.value)}
                      placeholder="905XXXXXXXXX"
                      dir="ltr"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                <CheckCircle2 className="h-5 w-5" />
                {loading ? "جاري تأسيس منشأتك المشفرة..." : "أنشئ منشأتي وافتح لوحة المدير المالي الآن"}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                بياناتك معزولة ومشفرة 100% — تجربة كاملة مجانية لمدة 14 يوماً بدون بطاقة.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}