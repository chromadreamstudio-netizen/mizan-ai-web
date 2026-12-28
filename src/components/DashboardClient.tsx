"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  CreditCard,
  FileText,
  Flame,
  Printer,
  Radar,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Upload,
  Wallet,
} from "lucide-react";

const DEMO_BUSINESSES = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    label: "🇹🇷 مطعم الشام — بورصة (تجريبي TRY)",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    label: "🇸🇦 مطعم الدرعية — الرياض (تجريبي SAR)",
  },
];

type TabKey = "pulse" | "radar" | "simulator" | "scanner" | "settings";

interface OverviewData {
  business: {
    id: string;
    name: string;
    country_code: string;
    base_currency: string;
    dual_usd_tracking: boolean;
    vat_rate: number;
    labor_load_factor: number;
    monthly_rent: number;
    monthly_fixed_overhead: number;
    monthly_payroll_base: number;
    owner_monthly_salary: number;
    current_cash_reserve: number;
    target_food_cost_pct: number;
    whatsapp_owner_phone: string | null;
    subscription_plan: string;
    is_demo: boolean;
  };
  usd_rate: number;
  daily_envelopes: {
    actual_cash_in: number;
    gross_sales: number;
    envelopes: {
      trust_vault: {
        label_ar: string;
        amount: number;
        breakdown: { vat: number; suppliers_cogs: number; delivery_fees: number };
      };
      fixed_bills_piggybank: { label_ar: string; amount: number };
      owner_and_emergency: { label_ar: string; amount: number };
      true_free_profit: { label_ar: string; amount: number; status: string };
    };
  };
  diagnostic: {
    period_days: number;
    usd_rate: number;
    kpis: {
      gross_sales_local: number;
      gross_sales_usd: number;
      net_sales_local: number;
      vat_vault_local: number;
      paper_profit_local: number;
      paper_profit_usd: number;
      actual_cash_profit_local: number;
      actual_cash_profit_usd: number;
      net_margin_pct: number;
      daily_break_even_local: number;
      avg_daily_sales_local: number;
      prime_cost_pct: number;
      rent_ratio_pct: number;
      hidden_labor_iceberg_local: number;
      unpaid_suppliers_local: number;
      dead_stock_local: number;
      cash_runway_days: number;
      capex_payback_months: number | null;
      total_bleeding_local: number;
      total_bleeding_usd: number;
    };
    alerts: Array<{
      killer_code: string;
      severity: "info" | "warning" | "critical";
      title_ar: string;
      message_ar: string;
      impact_local: number;
      impact_usd: number;
    }>;
  };
  price_hike_alerts: Array<{
    id: string;
    title_ar: string;
    message_ar: string;
    impact_local: number;
    impact_usd: number;
    severity: string;
  }>;
  recent_invoices: Array<{
    id: string;
    supplier_name_raw: string;
    invoice_date: string;
    original_language: string;
    translated_summary_ar: string;
    subtotal_local: number;
    vat_amount_local: number;
    total_local: number;
    total_usd: number;
    payment_status: string;
    ai_confidence: number;
    verification_status: string;
  }>;
}

function fmt(n: number | undefined | null, currency: string) {
  const val = Number(n || 0);
  return `${Math.round(val).toLocaleString("en-US")} ${currency}`;
}

export function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bizId = searchParams.get("biz") || DEMO_BUSINESSES[0].id;

  const [activeTab, setActiveTab] = useState<TabKey>("pulse");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // --- تسجيل إغلاق اليوم (Z-Report) ---
  const [cashInput, setCashInput] = useState("6500");
  const [cardInput, setCardInput] = useState("8200");
  const [deliveryInput, setDeliveryInput] = useState("7000");
  const [deliveryCommInput, setDeliveryCommInput] = useState("1820");
  const [savingSale, setSavingSale] = useState(false);
  const [saleSavedMsg, setSaleSavedMsg] = useState("");

  // --- تسجيل مصروف أو سحب شخصي من الدرج ---
  const [expType, setExpType] = useState("owner_drawing");
  const [expAmount, setExpAmount] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [savingExp, setSavingExp] = useState(false);
  const [expSavedMsg, setExpSavedMsg] = useState("");

  // --- إعدادات المنشأة ---
  const [setRent, setSetRent] = useState("");
  const [setPayroll, setSetPayroll] = useState("");
  const [setOverhead, setSetOverhead] = useState("");
  const [setOwnerSalary, setSetOwnerSalary] = useState("");
  const [setCashReserve, setSetCashReserve] = useState("");
  const [setVatRate, setSetVatRate] = useState("");
  const [setWhatsapp, setSetWhatsapp] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  // --- محاكي القرارات ---
  const [simType, setSimType] = useState<"discount" | "bulk_purchase">("discount");
  const [simPrice, setSimPrice] = useState(250);
  const [simCost, setSimCost] = useState(170);
  const [simDiscountPct, setSimDiscountPct] = useState(15);
  const [simOrderAmt, setSimOrderAmt] = useState(80000);
  const [simSupDisc, setSimSupDisc] = useState(8);
  const [simFreeCash, setSimFreeCash] = useState(90000);
  const [simUpcomingBills, setSimUpcomingBills] = useState(55000);
  const [simResult, setSimResult] = useState<{
    verdict: string;
    headline_ar: string;
    details_ar: string;
  } | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  // --- قارئ الفواتير الحية ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsingInvoice, setParsingInvoice] = useState(false);
  const [parseResult, setParseResult] = useState<Record<string, unknown> | null>(null);
  const [parseError, setParseError] = useState("");

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/mizan/overview?biz=${encodeURIComponent(bizId)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "تعذر تحميل بيانات الداش بورد");
        setData(null);
      } else {
        setData(json);
        const b = json.business;
        setSetRent(String(b.monthly_rent ?? 0));
        setSetPayroll(String(b.monthly_payroll_base ?? 0));
        setSetOverhead(String(b.monthly_fixed_overhead ?? 0));
        setSetOwnerSalary(String(b.owner_monthly_salary ?? 0));
        setSetCashReserve(String(b.current_cash_reserve ?? 0));
        setSetVatRate(String(b.vat_rate ?? 0));
        setSetWhatsapp(String(b.whatsapp_owner_phone ?? ""));
      }
    } catch {
      setError("حدث خطأ غير متوقع أثناء الاتصال بالخادم.");
    } finally {
      setLoading(false);
    }
  }, [bizId]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  async function handleSaveDailySale(e: React.FormEvent) {
    e.preventDefault();
    setSavingSale(true);
    setSaleSavedMsg("");
    try {
      const res = await fetch("/api/mizan/daily-sale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: bizId,
          cash_sales: Number(cashInput || 0),
          card_sales: Number(cardInput || 0),
          delivery_gross_sales: Number(deliveryInput || 0),
          delivery_commission: Number(deliveryCommInput || 0),
          delivery_packaging_cost: Math.round(Number(deliveryInput || 0) * 0.04),
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setSaleSavedMsg("✅ تم حفظ إغلاق اليوم وإعادة حساب الصناديق الـ 4 بنجاح!");
        await fetchOverview();
      } else {
        setSaleSavedMsg(`❌ ${json.error || "فشل الحفظ"}`);
      }
    } finally {
      setSavingSale(false);
    }
  }

  async function handleSaveExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expAmount || Number(expAmount) <= 0) return;
    setSavingExp(true);
    setExpSavedMsg("");
    try {
      const res = await fetch("/api/mizan/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: bizId,
          expense_type: expType,
          amount_local: Number(expAmount),
          description: expDesc,
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setExpSavedMsg(`✅ تم التسجيل بنجاح ($${json.amount_usd}) وتحديث رادار النزيف!`);
        setExpAmount("");
        setExpDesc("");
        await fetchOverview();
      } else {
        setExpSavedMsg(`❌ ${json.detail || json.error || "تعذر الحفظ"}`);
      }
    } finally {
      setSavingExp(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const res = await fetch("/api/mizan/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: bizId,
          monthly_rent: Number(setRent || 0),
          monthly_payroll_base: Number(setPayroll || 0),
          monthly_fixed_overhead: Number(setOverhead || 0),
          owner_monthly_salary: Number(setOwnerSalary || 0),
          current_cash_reserve: Number(setCashReserve || 0),
          vat_rate: Number(setVatRate || 0),
          whatsapp_owner_phone: setWhatsapp,
        }),
      });
      const json = await res.json();
      if (res.ok && json.updated) {
        setSettingsMsg("✅ تم تحديث ثوابت المنشأة وإعادة حساب نقطة التعادل والصناديق!");
        await fetchOverview();
      } else {
        setSettingsMsg(`❌ ${json.detail || json.error || "تعذر التحديث"}`);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleRunSimulation() {
    setSimLoading(true);
    setSimResult(null);
    const params =
      simType === "discount"
        ? { current_price: simPrice, unit_cost: simCost, discount_pct: simDiscountPct }
        : {
            order_amount: simOrderAmt,
            supplier_discount_pct: simSupDisc,
            free_cash_available: simFreeCash,
            upcoming_bills_15d: simUpcomingBills,
          };
    try {
      const res = await fetch("/api/mizan/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario_type: simType, params }),
      });
      const json = await res.json();
      if (res.ok) {
        setSimResult(json);
      } else {
        setSimResult({
          verdict: "red",
          headline_ar: "تعذر تشغيل المحاكي",
          details_ar: json.error || "تحقق من اتصال خادم Oracle",
        });
      }
    } finally {
      setSimLoading(false);
    }
  }

  async function handleUploadInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;
    setParsingInvoice(true);
    setParseError("");
    setParseResult(null);

    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("business_id", bizId);
      const res = await fetch("/api/mizan/parse-invoice", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setParseError(json.detail || json.error || "فشل تحليل الفاتورة.");
      } else {
        setParseResult(json);
        await fetchOverview();
      }
    } catch {
      setParseError("حدث خطأ أثناء رفع صورة الفاتورة.");
    } finally {
      setParsingInvoice(false);
    }
  }

  const currency = data?.business.base_currency || "TRY";
  const kpis = data?.diagnostic.kpis;
  const env = data?.daily_envelopes.envelopes;
  const isCustomBiz = Boolean(
    data?.business && !DEMO_BUSINESSES.some((d) => d.id === data.business.id)
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              الرئيسية
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white">Mizan AI</span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                  لوحة المدير المالي الحية
                </span>
              </div>
              {data && (
                <p className="text-[11px] text-slate-400">
                  {data.business.name} • سعر الصرف الحي: 1$ = {data.usd_rate.toFixed(2)} {currency}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* محوّل المنشآت (يعرض اسم المنشأة الحقيقية أولاً + حسابات العرض الميداني) */}
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs">
              <Building2 className="h-4 w-4 text-emerald-400" />
              <select
                value={bizId}
                onChange={(e) => router.push(`/dashboard?biz=${e.target.value}`)}
                className="bg-transparent font-bold text-slate-100 focus:outline-none cursor-pointer"
              >
                {isCustomBiz && data && (
                  <option value={data.business.id} className="bg-slate-900 text-emerald-300">
                    🏢 {data.business.name} ({data.business.base_currency})
                  </option>
                )}
                {DEMO_BUSINESSES.map((b) => (
                  <option key={b.id} value={b.id} className="bg-slate-900 text-slate-100">
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href={`/billing?country=${data?.business.country_code || "TR"}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
            >
              <CreditCard className="h-3.5 w-3.5" />
              الاشتراك
            </Link>

            <button
              onClick={fetchOverview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-emerald-500/60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
              تحديث
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Printer className="h-3.5 w-3.5" />
              تقرير PDF
            </button>
          </div>
        </div>

        {/* شريط التنقل بين الشاشات الـ 5 */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3">
          {[
            { id: "pulse", label: "1. النبض والصناديق الـ 4", icon: Activity },
            { id: "radar", label: "2. رادار القتلة الـ 11", icon: Radar },
            { id: "simulator", label: "3. محاكي القرارات", icon: Calculator },
            { id: "scanner", label: "4. قارئ الفواتير (AI)", icon: Upload },
            { id: "settings", label: "5. إعدادات المنشأة", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isActive
                    ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                    : "border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6">
        {loading && !data && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 py-20 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="mt-3 text-sm font-bold text-slate-300">
              جاري تشغيل المحرك المالي الحتمي وتحليل القتلة الـ 11...
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            <div className="flex items-center gap-2 font-extrabold text-rose-300">
              <ShieldAlert className="h-5 w-5" />
              تنبيه اتصال بالخادم
            </div>
            <p className="mt-2">{error}</p>
          </div>
        )}

        {data && kpis && env && (
          <>
            {/* الشاشة 1: النبض اليومي والصناديق الـ 4 */}
            {activeTab === "pulse" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs text-slate-400">
                      إجمالي المبيعات ({data.diagnostic.period_days} يوماً)
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-white">
                      {fmt(kpis.gross_sales_local, currency)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-emerald-400">
                      ≈ ${kpis.gross_sales_usd.toLocaleString("en-US")} • ضريبة محجوزة:{" "}
                      {fmt(kpis.vat_vault_local, currency)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-rose-200">إجمالي النزيف القابل للاسترداد</p>
                      <Flame className="h-4 w-4 text-rose-400" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-rose-300">
                      {fmt(kpis.total_bleeding_local, currency)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-rose-200/80">
                      ≈ ${kpis.total_bleeding_usd.toLocaleString("en-US")} ({data.diagnostic.alerts.length} تنبيهات)
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs text-slate-400">نقطة التعادل اليومية مقابل متوسطك</p>
                    <p className="mt-2 text-2xl font-extrabold text-amber-300">
                      {fmt(kpis.daily_break_even_local, currency)}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      متوسط بيعك الصافي اليومي:{" "}
                      <span
                        className={
                          kpis.avg_daily_sales_local >= kpis.daily_break_even_local
                            ? "font-bold text-emerald-400"
                            : "font-bold text-rose-400"
                        }
                      >
                        {fmt(kpis.avg_daily_sales_local, currency)}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs text-slate-400">أيام الأمان النقدي (Cash Runway)</p>
                    <p
                      className={`mt-2 text-2xl font-extrabold ${
                        kpis.cash_runway_days < 30 ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {kpis.cash_runway_days} يوماً
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      نسبة الإيجار: {kpis.rent_ratio_pct}% • قاعدة الـ 60%: {kpis.prime_cost_pct}%
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* الصناديق الـ 4 */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h2 className="text-lg font-extrabold text-white">
                          توزيع كاش الليلة (الصناديق الأربعة)
                        </h2>
                        <p className="text-xs text-slate-400">
                          مبني على آخر إغلاق كاشير ({fmt(data.daily_envelopes.actual_cash_in, currency)})
                        </p>
                      </div>
                      <Wallet className="h-6 w-6 text-emerald-400" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
                        <div>
                          <p className="font-bold text-rose-300">🔴 {env.trust_vault.label_ar}</p>
                          <p className="mt-1 text-xs text-slate-300">
                            ضريبة: {fmt(env.trust_vault.breakdown.vat, currency)} • موردين:{" "}
                            {fmt(env.trust_vault.breakdown.suppliers_cogs, currency)} • توصيل:{" "}
                            {fmt(env.trust_vault.breakdown.delivery_fees, currency)}
                          </p>
                        </div>
                        <span className="text-lg font-extrabold text-rose-300">
                          {fmt(env.trust_vault.amount, currency)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                        <div>
                          <p className="font-bold text-amber-300">🟡 {env.fixed_bills_piggybank.label_ar}</p>
                          <p className="mt-1 text-xs text-slate-300">
                            يشمل أعباء العمالة المخفية ({fmt(kpis.hidden_labor_iceberg_local, currency)} شهرياً)
                          </p>
                        </div>
                        <span className="text-lg font-extrabold text-amber-300">
                          {fmt(env.fixed_bills_piggybank.amount, currency)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
                        <div>
                          <p className="font-bold text-sky-300">🔵 {env.owner_and_emergency.label_ar}</p>
                          <p className="mt-1 text-xs text-slate-300">حصتك اليومية المعتمدة + 5% طوارئ</p>
                        </div>
                        <span className="text-lg font-extrabold text-sky-300">
                          {fmt(env.owner_and_emergency.amount, currency)}
                        </span>
                      </div>

                      <div
                        className={`flex items-center justify-between rounded-xl border p-4 ${
                          env.true_free_profit.amount >= 0
                            ? "border-emerald-500/40 bg-emerald-500/15"
                            : "border-rose-500 bg-rose-600/20"
                        }`}
                      >
                        <div>
                          <p className="text-base font-extrabold text-white">
                            {env.true_free_profit.amount >= 0
                              ? "🟢 الربح الصافي الحر الحقيقي اليوم"
                              : "🚨 المحل ينزف اليوم! (عجز نقدي يومي)"}
                          </p>
                          <p className="text-xs text-slate-300">
                            هذا المبلغ هو ما تبقى فعلياً بعد تغطية كل الالتزامات الصامتة
                          </p>
                        </div>
                        <span
                          className={`text-xl font-extrabold ${
                            env.true_free_profit.amount >= 0 ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {fmt(env.true_free_profit.amount, currency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* العمود الأيسر: تسجيل إغلاق اليوم + تسجيل سحب/مصروف */}
                  <div className="lg:col-span-5 space-y-5 print:hidden">
                    <form
                      onSubmit={handleSaveDailySale}
                      className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3.5"
                    >
                      <div>
                        <h3 className="text-sm font-extrabold text-white">
                          تسجيل إغلاق اليوم السريع (Z-Report)
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          أدخل أرقام إغلاق الكاشير لتتحدث الصناديق الـ 4 فوراً
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="text-slate-300">مبيعات الكاش ({currency})</span>
                          <input
                            type="number"
                            value={cashInput}
                            onChange={(e) => setCashInput(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">مبيعات الشبكة/البطاقة</span>
                          <input
                            type="number"
                            value={cardInput}
                            onChange={(e) => setCardInput(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">مبيعات تطبيقات التوصيل</span>
                          <input
                            type="number"
                            value={deliveryInput}
                            onChange={(e) => setDeliveryInput(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">عمولة وخصم التوصيل</span>
                          <input
                            type="number"
                            value={deliveryCommInput}
                            onChange={(e) => setDeliveryCommInput(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={savingSale}
                        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {savingSale ? "جاري الحفظ..." : "احفظ الإغلاق ووزّع الصناديق الـ 4"}
                      </button>

                      {saleSavedMsg && (
                        <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-emerald-300">
                          {saleSavedMsg}
                        </p>
                      )}
                    </form>

                    {/* نموذج تسجيل سحب شخصي أو مصروف فوري */}
                    <form
                      onSubmit={handleSaveExpense}
                      className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3"
                    >
                      <h3 className="text-sm font-extrabold text-amber-300">
                        تسجيل سحب شخصي من الدرج / مصروف طارئ
                      </h3>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="text-slate-300">النوع</span>
                          <select
                            value={expType}
                            onChange={(e) => setExpType(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          >
                            <option value="owner_drawing">سحب شخصي للمالك</option>
                            <option value="maintenance">صيانة ومصاريف طارئة</option>
                            <option value="marketing">إعلانات وتسويق</option>
                            <option value="utilities">كهرباء / غاز / ماء</option>
                            <option value="other">مصروف آخر</option>
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">المبلغ ({currency})</span>
                          <input
                            type="number"
                            required
                            value={expAmount}
                            onChange={(e) => setExpAmount(e.target.value)}
                            placeholder="مثال: 5000"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                          />
                        </label>
                      </div>
                      <input
                        value={expDesc}
                        onChange={(e) => setExpDesc(e.target.value)}
                        placeholder="وصف مختصر (اختياري)..."
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="submit"
                        disabled={savingExp}
                        className="w-full rounded-xl border border-amber-500/50 bg-amber-500/15 py-2.5 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
                      >
                        {savingExp ? "جاري التسجيل..." : "سجّل في الخزنة وحدث الرادار"}
                      </button>
                      {expSavedMsg && (
                        <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-amber-300">
                          {expSavedMsg}
                        </p>
                      )}
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* الشاشة 2: رادار القتلة الـ 11 والفواتير */}
            {activeTab === "radar" && (
              <div className="space-y-6">
                {data.price_hike_alerts.length > 0 && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-3">
                    <h2 className="flex items-center gap-2 text-base font-extrabold text-amber-300">
                      <TrendingDown className="h-5 w-5" />
                      رادار التضخم الصامت (موردون رفعوا أسعارهم عليك دون إشعار)
                    </h2>
                    <div className="grid gap-3 md:grid-cols-2">
                      {data.price_hike_alerts.map((a) => (
                        <div key={a.id} className="rounded-xl border border-amber-500/30 bg-slate-950 p-4">
                          <p className="font-bold text-amber-200">{a.title_ar}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">{a.message_ar}</p>
                          <p className="mt-2 text-xs font-extrabold text-rose-400">
                            الأثر المالي: {fmt(a.impact_local, currency)} (${a.impact_usd})
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold text-white">
                    رادار القتلة الماليين (مرتبة من أكبر نزيف للأصغر)
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.diagnostic.alerts.map((alert, i) => (
                      <div
                        key={`${alert.killer_code}-${i}`}
                        className={`rounded-2xl border p-5 ${
                          alert.severity === "critical"
                            ? "border-rose-500/40 bg-rose-500/10"
                            : alert.severity === "warning"
                            ? "border-amber-500/35 bg-amber-500/10"
                            : "border-sky-500/30 bg-sky-500/10"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <AlertTriangle
                              className={`h-5 w-5 shrink-0 ${
                                alert.severity === "critical"
                                  ? "text-rose-400"
                                  : alert.severity === "warning"
                                  ? "text-amber-400"
                                  : "text-sky-400"
                              }`}
                            />
                            <h3 className="font-extrabold text-white">{alert.title_ar}</h3>
                          </div>
                          <span className="shrink-0 rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                            {fmt(alert.impact_local, currency)}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{alert.message_ar}</p>
                        {data.business.dual_usd_tracking && (
                          <p className="mt-2 text-xs text-slate-400">
                            المعادل بالدولار: <span className="font-bold text-amber-300">${alert.impact_usd}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-white">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    سجل الفواتير المحللة والمترجمة (Audit Trail)
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2.5 px-3">التاريخ</th>
                          <th className="py-2.5 px-3">المورد</th>
                          <th className="py-2.5 px-3">الملخص المترجم للعربية</th>
                          <th className="py-2.5 px-3">الضريبة</th>
                          <th className="py-2.5 px-3">الإجمالي</th>
                          <th className="py-2.5 px-3">الدقة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {data.recent_invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-800/40">
                            <td className="py-3 px-3 text-slate-300">{inv.invoice_date}</td>
                            <td className="py-3 px-3 font-bold text-white">
                              {inv.supplier_name_raw}
                              <span className="mr-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-emerald-400">
                                {inv.original_language}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-300">{inv.translated_summary_ar}</td>
                            <td className="py-3 px-3 text-amber-300">{fmt(inv.vat_amount_local, currency)}</td>
                            <td className="py-3 px-3 font-extrabold text-white">
                              {fmt(inv.total_local, currency)}
                              <div className="text-[10px] font-normal text-slate-400">${inv.total_usd}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  inv.verification_status === "verified"
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : "bg-amber-500/15 text-amber-300"
                                }`}
                              >
                                <ShieldCheck className="h-3 w-3" />
                                {inv.ai_confidence}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* الشاشة 3: محاكي القرارات */}
            {activeTab === "simulator" && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-7 space-y-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      محاكي القرارات «اسأل قبل ما تغلط»
                    </h2>
                    <p className="text-xs text-slate-400">
                      اختبر أي خصم أو عرض شراء جملة عبر محرك Python قبل أن تخسر كاشك
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setSimType("discount")}
                      className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${
                        simType === "discount"
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-slate-700 bg-slate-950 text-slate-300"
                      }`}
                    >
                      1. اختبار فخ الخصم للزبائن
                    </button>
                    <button
                      onClick={() => setSimType("bulk_purchase")}
                      className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${
                        simType === "bulk_purchase"
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-slate-700 bg-slate-950 text-slate-300"
                      }`}
                    >
                      2. اختبار عرض شراء بالجملة من مورد
                    </button>
                  </div>

                  {simType === "discount" ? (
                    <div className="space-y-4 text-sm">
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-300">سعر بيع الوجبة / المنتج الحالي ({currency})</span>
                          <span className="font-bold text-white">{simPrice}</span>
                        </div>
                        <input
                          type="number"
                          value={simPrice}
                          onChange={(e) => setSimPrice(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-300">التكلفة المباشرة للوجبة / القطعة ({currency})</span>
                          <span className="font-bold text-amber-300">{simCost}</span>
                        </div>
                        <input
                          type="number"
                          value={simCost}
                          onChange={(e) => setSimCost(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-300">نسبة الخصم التي تفكر فيها</span>
                          <span className="font-bold text-rose-400">{simDiscountPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={40}
                          value={simDiscountPct}
                          onChange={(e) => setSimDiscountPct(Number(e.target.value))}
                          className="w-full accent-rose-500"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <label className="space-y-1">
                        <span className="text-slate-300">قيمة صفقة الجملة ({currency})</span>
                        <input
                          type="number"
                          value={simOrderAmt}
                          onChange={(e) => setSimOrderAmt(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-300">خصم المورد (%)</span>
                        <input
                          type="number"
                          value={simSupDisc}
                          onChange={(e) => setSimSupDisc(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-300">الكاش الحر بيدك الآن ({currency})</span>
                        <input
                          type="number"
                          value={simFreeCash}
                          onChange={(e) => setSimFreeCash(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-300">فواتير وإيجار خلال 15 يوماً</span>
                        <input
                          type="number"
                          value={simUpcomingBills}
                          onChange={(e) => setSimUpcomingBills(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      </label>
                    </div>
                  )}

                  <button
                    onClick={handleRunSimulation}
                    disabled={simLoading}
                    className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    {simLoading ? "جاري الحساب الحتمي..." : "احسب القرار الآن عبر Mizan Engine"}
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-5 flex flex-col justify-center">
                  {!simResult ? (
                    <div className="text-center text-slate-400 space-y-2 py-10">
                      <Calculator className="mx-auto h-10 w-10 text-slate-600" />
                      <p className="text-sm font-bold text-slate-300">
                        اضغط زر «احسب القرار الآن» ليرد عليك المدير المالي باللون الأحمر أو الأخضر
                      </p>
                    </div>
                  ) : (
                    <div
                      className={`rounded-2xl border p-6 space-y-3 ${
                        simResult.verdict === "red"
                          ? "border-rose-500 bg-rose-500/15"
                          : simResult.verdict === "amber"
                          ? "border-amber-500 bg-amber-500/15"
                          : "border-emerald-500 bg-emerald-500/15"
                      }`}
                    >
                      <p className="text-lg font-extrabold text-white">{simResult.headline_ar}</p>
                      <p className="text-sm leading-relaxed text-slate-200">{simResult.details_ar}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* الشاشة 4: قارئ الفواتير (AI) */}
            {activeTab === "scanner" && (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleUploadInvoice}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-6 space-y-5"
                >
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      جرّب على فاتورتك الحقيقية الآن (تركية Fiş أو عربية)
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      ارفع صورة أي فاتورة مشتريات — سيترجمها Mizan AI للعربية، ويفصل ضريبة الـ KDV/VAT، ويكشف ارتفاع الأسعار خلال ثوانٍ.
                    </p>
                  </div>

                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950 p-8 text-center cursor-pointer hover:border-emerald-500/60 transition">
                    <Upload className="h-9 w-9 text-emerald-400" />
                    <span className="mt-3 text-sm font-bold text-white">
                      {selectedFile ? selectedFile.name : "اضغط لاختيار صورة فاتورة (JPG / PNG)"}
                    </span>
                    <span className="mt-1 text-xs text-slate-400">
                      ضغط تلقائي + حفظ آمن في خزنة الفواتير (Click-to-Proof)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={!selectedFile || parsingInvoice}
                    className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {parsingInvoice ? "جاري القراءة والترجمة وفصل الضريبة..." : "حلّل وترجم الفاتورة الآن"}
                  </button>

                  {parseError && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
                      ❌ {parseError}
                    </div>
                  )}
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-6">
                  {!parseResult ? (
                    <div className="flex h-full flex-col items-center justify-center py-12 text-center text-slate-400">
                      <CheckCircle2 className="h-10 w-10 text-slate-700" />
                      <p className="mt-3 text-sm font-bold text-slate-300">
                        ستظهر هنا الترجمة العربية الدقيقة وتفصيل الأصناف وتنبيهات ارتفاع الأسعار
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <span className="font-extrabold text-emerald-400">
                          ✅ تم تحليل الفاتورة وحفظها في Supabase
                        </span>
                        <span className="text-xs text-slate-400">
                          المعادل: ${String(parseResult.total_usd || 0)}
                        </span>
                      </div>
                      <pre
                        className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-left text-xs text-emerald-300"
                        dir="ltr"
                      >
                        {JSON.stringify(parseResult.parsed, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* الشاشة 5: إعدادات المنشأة */}
            {activeTab === "settings" && (
              <form
                onSubmit={handleSaveSettings}
                className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">إعدادات وثوابت {data.business.name}</h2>
                    <p className="text-xs text-slate-400">
                      أي تعديل هنا يعيد حساب الصناديق الـ 4 ونقطة التعادل اليومية فوراً
                    </p>
                  </div>
                  <Settings className="h-6 w-6 text-emerald-400" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-300">الإيجار الشهري ({currency})</span>
                    <input
                      type="number"
                      value={setRent}
                      onChange={(e) => setSetRent(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">إجمالي الرواتب الأساسية ({currency})</span>
                    <input
                      type="number"
                      value={setPayroll}
                      onChange={(e) => setSetPayroll(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">مصاريف ثابتة شهرية (كهرباء/غاز/إنترنت)</span>
                    <input
                      type="number"
                      value={setOverhead}
                      onChange={(e) => setSetOverhead(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">راتب المالك الشهري المعتمد</span>
                    <input
                      type="number"
                      value={setOwnerSalary}
                      onChange={(e) => setSetOwnerSalary(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">السيولة الاحتياطية الحالية ({currency})</span>
                    <input
                      type="number"
                      value={setCashReserve}
                      onChange={(e) => setSetCashReserve(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-300">نسبة الضريبة (KDV / VAT %)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={setVatRate}
                      onChange={(e) => setSetVatRate(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-slate-300">رقم واتساب المالك (لتلقي التقارير السرية وتنبيهات العجز)</span>
                    <input
                      value={setWhatsapp}
                      onChange={(e) => setSetWhatsapp(e.target.value)}
                      placeholder="905XXXXXXXXX"
                      dir="ltr"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {savingSettings ? "جاري الحفظ..." : "حفظ الإعدادات وتحديث الحسابات"}
                </button>

                {settingsMsg && (
                  <p className="rounded-xl bg-slate-950 p-3 text-xs font-bold text-emerald-300">
                    {settingsMsg}
                  </p>
                )}
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}