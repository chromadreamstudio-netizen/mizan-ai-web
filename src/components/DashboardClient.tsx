"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { InvoiceResultCard } from "./InvoiceResultCard";
import {
  Activity,
  AlertTriangle,
  Building2,
  Calculator,
  Camera,
  CheckCircle2,
  CreditCard,
  FileText,
  Flame,
  HelpCircle,
  LogOut,
  MessageSquare,
  Radar,
  RefreshCw,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Upload,
  Wallet,
  X,
} from "lucide-react";

const DEMO_BUSINESSES = [
  { id: "11111111-1111-4111-8111-111111111101", label: "🇹🇷 مطعم الشام — بورصة (TRY)" },
  { id: "11111111-1111-4111-8111-111111111102", label: "🇸🇦 مطعم الدرعية — الرياض (SAR)" },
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
    monthly_rent: number;
    monthly_fixed_overhead: number;
    monthly_payroll_base: number;
    owner_monthly_salary: number;
    current_cash_reserve: number;
    whatsapp_owner_phone: string | null;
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
    kpis: {
      gross_sales_local: number;
      gross_sales_usd: number;
      vat_vault_local: number;
      daily_break_even_local: number;
      avg_daily_sales_local: number;
      prime_cost_pct: number;
      rent_ratio_pct: number;
      hidden_labor_iceberg_local: number;
      cash_runway_days: number;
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
  }>;
  recent_invoices: Array<{
    id: string;
    supplier_name_raw: string;
    invoice_date: string;
    original_language: string;
    translated_summary_ar: string;
    vat_amount_local: number;
    total_local: number;
    total_usd: number;
    ai_confidence: number;
    verification_status: string;
  }>;
}

function fmt(n: number | undefined | null, currency: string) {
  return `${Math.round(Number(n || 0)).toLocaleString("en-US")} ${currency}`;
}

function getSupabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );
}

export function DashboardClient({ mode = "live" }: { mode?: "live" | "demo" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = mode === "demo";

  const [bizId, setBizId] = useState<string>(
    isDemo ? searchParams.get("biz") || DEMO_BUSINESSES[0].id : searchParams.get("biz") || ""
  );
  const [myBusinesses, setMyBusinesses] = useState<Array<{ id: string; name: string; base_currency: string }>>([]);
  const [accessToken, setAccessToken] = useState<string>("");
  const [authReady, setAuthReady] = useState<boolean>(isDemo);

  const [activeTab, setActiveTab] = useState<TabKey>("pulse");
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [shareToast, setShareToast] = useState<string>("");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // خانات نظيفة بدون أرقام وهمية
  const [cashInput, setCashInput] = useState("");
  const [cardInput, setCardInput] = useState("");
  const [deliveryInput, setDeliveryInput] = useState("");
  const [deliveryCommInput, setDeliveryCommInput] = useState("");
  const [savingSale, setSavingSale] = useState(false);
  const [saleSavedMsg, setSaleSavedMsg] = useState("");

  const [expType, setExpType] = useState("owner_drawing");
  const [expAmount, setExpAmount] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [savingExp, setSavingExp] = useState(false);
  const [expSavedMsg, setExpSavedMsg] = useState("");

  const [setRent, setSetRent] = useState("");
  const [setPayroll, setSetPayroll] = useState("");
  const [setOverhead, setSetOverhead] = useState("");
  const [setOwnerSalary, setSetOwnerSalary] = useState("");
  const [setCashReserve, setSetCashReserve] = useState("");
  const [setVatRate, setSetVatRate] = useState("");
  const [setWhatsapp, setSetWhatsapp] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  const [simType, setSimType] = useState<"discount" | "bulk_purchase">("discount");
  const [simPrice, setSimPrice] = useState(250);
  const [simCost, setSimCost] = useState(170);
  const [simDiscountPct, setSimDiscountPct] = useState(15);
  const [simOrderAmt, setSimOrderAmt] = useState(80000);
  const [simSupDisc, setSimSupDisc] = useState(8);
  const [simFreeCash, setSimFreeCash] = useState(90000);
  const [simUpcomingBills, setSimUpcomingBills] = useState(55000);
  const [simResult, setSimResult] = useState<{ verdict: string; headline_ar: string; details_ar: string } | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsingInvoice, setParsingInvoice] = useState(false);
  const [parseResult, setParseResult] = useState<Record<string, unknown> | null>(null);
  const [parseError, setParseError] = useState("");

  // عزل جلسة العميل الحقيقي عن وضع الديمو
  useEffect(() => {
    if (isDemo) {
      const q = searchParams.get("biz");
      setBizId(q && DEMO_BUSINESSES.some((d) => d.id === q) ? q : DEMO_BUSINESSES[0].id);
      setAuthReady(true);
      return;
    }

    async function initLiveSession() {
      const sb = getSupabaseBrowser();
      const { data: sessData } = await sb.auth.getSession();
      const token = sessData.session?.access_token;
      if (!token) {
        router.replace("/start?mode=login");
        return;
      }
      setAccessToken(token);

      const res = await fetch("/api/mizan/my-businesses", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();
      const list = Array.isArray(json.businesses) ? json.businesses : [];
      if (list.length === 0) {
        router.replace("/start?step=setup");
        return;
      }
      setMyBusinesses(list);
      const qBiz = searchParams.get("biz");
      const matched = list.find((b: { id: string }) => b.id === qBiz);
      setBizId(matched ? matched.id : list[0].id);
      setAuthReady(true);
    }
    initLiveSession();
  }, [isDemo, router, searchParams]);

  const fetchOverview = useCallback(async () => {
    if (!authReady || !bizId) return;
    setLoading(true);
    setError("");
    try {
      const headers: Record<string, string> = {};
      if (!isDemo && accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const res = await fetch(`/api/mizan/overview?biz=${encodeURIComponent(bizId)}`, {
        headers,
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "تعذر تحميل بيانات لوحة المدير المالي.");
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
  }, [authReady, bizId, isDemo, accessToken]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  async function handleLogout() {
    await getSupabaseBrowser().auth.signOut();
    router.replace("/");
  }

  async function handleShareOrPrintReport() {
    if (!data) return;
    const cur = data.business.base_currency;
    const k = data.diagnostic.kpis;
    const e = data.daily_envelopes.envelopes;
    const summary = [
      `📊 تقرير المدير المالي — ${data.business.name}`,
      `💰 المبيعات (${data.diagnostic.period_days} يوم): ${fmt(k.gross_sales_local, cur)} ($${k.gross_sales_usd})`,
      `🔥 النزيف القابل للاسترداد: ${fmt(k.total_bleeding_local, cur)}`,
      `⚖️ نقطة التعادل اليومية: ${fmt(k.daily_break_even_local, cur)}`,
      `⏳ أيام الأمان النقدي: ${k.cash_runway_days} يوماً`,
      `--- توزيع كاش الليلة ---`,
      `🔴 الأمانات: ${fmt(e.trust_vault.amount, cur)}`,
      `🟡 الإيجار والرواتب: ${fmt(e.fixed_bills_piggybank.amount, cur)}`,
      `🔵 راتبك + طوارئ: ${fmt(e.owner_and_emergency.amount, cur)}`,
      `🟢 الربح الصافي الحر: ${fmt(e.true_free_profit.amount, cur)}`,
    ].join("\n");

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `تقرير ${data.business.name}`, text: summary });
        return;
      } catch {
        // إلغاء المشاركة من المستخدم
      }
    }
    if (isMobile) {
      await navigator.clipboard?.writeText(summary).catch(() => null);
      setShareToast("✅ تم نسخ التقرير التنفيذي؛ يمكنك لصقه ومشاركته في واتساب فوراً!");
      setTimeout(() => setShareToast(""), 3500);
      return;
    }
    window.print();
  }

  async function handleSaveDailySale(e: React.FormEvent) {
    e.preventDefault();
    if (isDemo) {
      setSaleSavedMsg("ℹ️ هذا حساب تجريبي؛ افتح حسابك المجاني لحفظ مبيعات مشروعك.");
      return;
    }
    setSavingSale(true);
    setSaleSavedMsg("");
    try {
      const res = await fetch("/api/mizan/daily-sale", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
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
        setSaleSavedMsg("✅ تم حفظ إغلاق اليوم وإعادة حساب الصناديق الـ 4!");
        setCashInput(""); setCardInput(""); setDeliveryInput(""); setDeliveryCommInput("");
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
    if (isDemo) {
      setExpSavedMsg("ℹ️ هذا حساب تجريبي؛ افتح حسابك المجاني لتسجيل مصاريفك.");
      return;
    }
    if (!expAmount || Number(expAmount) <= 0) return;
    setSavingExp(true);
    setExpSavedMsg("");
    try {
      const res = await fetch("/api/mizan/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          business_id: bizId,
          expense_type: expType,
          amount_local: Number(expAmount),
          description: expDesc,
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setExpSavedMsg(`✅ تم التسجيل ($${json.amount_usd}) وتحديث الرادار!`);
        setExpAmount(""); setExpDesc("");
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
    if (isDemo) {
      setSettingsMsg("ℹ️ إعدادات الحساب التجريبي للقراءة فقط.");
      return;
    }
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const res = await fetch("/api/mizan/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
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
        setSettingsMsg("✅ تم تحديث ثوابت المنشأة وإعادة حساب نقطة التعادل!");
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
      setSimResult(
        res.ok
          ? json
          : { verdict: "red", headline_ar: "تعذر تشغيل المحاكي", details_ar: json.error || "حاول مجدداً" }
      );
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
      const headers: Record<string, string> = {};
      if (!isDemo && accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const res = await fetch("/api/mizan/parse-invoice", { method: "POST", headers, body: fd });
      const json = await res.json();
      if (!res.ok) {
        setParseError(json.detail || json.error || "فشل تحليل الفاتورة.");
      } else {
        setParseResult(json);
        await fetchOverview();
      }
    } catch {
      setParseError("حدث خطأ أثناء رفع الفاتورة.");
    } finally {
      setParsingInvoice(false);
    }
  }

  const currency = data?.business.base_currency || "TRY";
  const kpis = data?.diagnostic.kpis;
  const env = data?.daily_envelopes.envelopes;
  const isFreshAccount =
    !isDemo &&
    Boolean(data) &&
    Number(kpis?.gross_sales_local || 0) === 0 &&
    (data?.recent_invoices?.length || 0) === 0;

  const navItems: Array<{ id: TabKey; shortLabel: string; label: string; icon: typeof Activity }> = [
    { id: "pulse", shortLabel: "النبض", label: "1. النبض والصناديق", icon: Activity },
    { id: "radar", shortLabel: "الرادار", label: "2. رادار القتلة الـ 11", icon: Radar },
    { id: "simulator", shortLabel: "المحاكي", label: "3. محاكي القرارات", icon: Calculator },
    { id: "scanner", shortLabel: "فاتورة", label: "4. قارئ الفواتير (AI)", icon: Camera },
    { id: "settings", shortLabel: "إعدادات", label: "5. إعدادات المنشأة", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28 md:pb-16">
      {isDemo && (
        <div className="border-b border-amber-500/30 bg-amber-500/15 px-3 py-2 text-center text-xs font-bold text-amber-200 print:hidden">
          <span>وضع العرض التجريبي الحي — </span>
          <Link href="/start" className="underline text-white hover:text-emerald-300">
            أنشئ حساب مشروعك الخاص مجاناً (14 يوماً) ←
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/" className="h-9 w-28 sm:w-32 overflow-hidden rounded-lg border border-slate-800 bg-[#050b18] shrink-0">
              <img src="/logo.jpg" alt="Mizan AI" className="h-full w-full object-cover object-center scale-125" />
            </Link>
            {data && (
              <div className="hidden sm:block truncate">
                <p className="text-xs font-extrabold text-white truncate">{data.business.name}</p>
                <p className="text-[11px] text-slate-400">
                  1$ = {data.usd_rate.toFixed(2)} {currency}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {(isDemo || myBusinesses.length > 1) && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] sm:text-xs">
                <Building2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <select
                  value={bizId}
                  onChange={(e) => router.push(`${isDemo ? "/demo" : "/dashboard"}?biz=${e.target.value}`)}
                  className="max-w-[115px] sm:max-w-none bg-transparent font-bold text-slate-100 focus:outline-none cursor-pointer"
                >
                  {(isDemo
                    ? DEMO_BUSINESSES
                    : myBusinesses.map((b) => ({ id: b.id, label: `${b.name} (${b.base_currency})` }))
                  ).map((b) => (
                    <option key={b.id} value={b.id} className="bg-slate-900 text-slate-100">
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => setShowGuide(true)}
              title="دليل الاستخدام السريع"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 hover:border-emerald-500/60"
            >
              <HelpCircle className="h-4 w-4 text-emerald-400" />
              <span className="hidden md:inline">دليل الاستخدام</span>
            </button>

            <Link
              href={`/billing?country=${data?.business.country_code || "TR"}`}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-500/15 px-2.5 py-2 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
            >
              <CreditCard className="h-4 w-4" />
              <span className="hidden sm:inline">الاشتراك</span>
            </Link>

            <button
              onClick={handleShareOrPrintReport}
              title="مشاركة التقرير أو طباعة PDF"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-2.5 sm:px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">مشاركة / PDF</span>
            </button>

            {!isDemo && (
              <button
                onClick={handleLogout}
                title="تسجيل الخروج"
                className="inline-flex items-center rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* تبويبات الشاشات الكبيرة */}
        <div className="mx-auto hidden md:flex max-w-7xl gap-2 px-4 pb-3">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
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

      {/* شريط التنقل السفلي الثابت على الجوال */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-lg md:hidden print:hidden">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  isActive ? "text-emerald-400 bg-emerald-500/10" : "text-slate-400"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* نافذة دليل التشغيل السريع */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white">دليل التشغيل السريع — Mizan AI</h3>
              <button onClick={() => setShowGuide(false)} className="rounded-lg p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <p className="font-extrabold text-emerald-400">1. شاشة النبض والصناديق الـ 4</p>
                <p className="mt-1">كل ليلة أدخل مبيعات اليوم (كاش + بطاقة + توصيل) في 30 ثانية ليقسمها ميزان إلى 4 صناديق ويخبرك بربحك الصافي الحر فقط.</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <p className="font-extrabold text-amber-300">2. قارئ الفواتير (زر فاتورة بالأسفل)</p>
                <p className="mt-1">صوّر أي فاتورة مشتريات تركية أو عربية بكاميرا جوالك ليترجمها ميزان، يفصل الضريبة، وينبّهك فوراً إذا رفع المورد سعره.</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <p className="font-extrabold text-rose-300">3. محاكي القرارات «اسأل قبل ما تغلط»</p>
                <p className="mt-1">قبل عمل أي خصم للزبائن أو شراء صفقة جملة، اختبر القرار من زر «المحاكي» ليرد عليك باللون الأخضر أو الأحمر.</p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <p className="flex items-center gap-1.5 font-extrabold text-emerald-300">
                  <MessageSquare className="h-4 w-4" />
                  4. أوامر واتساب السريعة (Mizan CFO)
                </p>
                <p className="mt-1">
                  اربط رقم واتسابك في «إعدادات»، ثم أرسل مباشرة: <strong>مبيعات 15000</strong> أو <strong>سحب 2000</strong> أو <strong>تقرير</strong> أو <strong>صورة فاتورة</strong>!
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-slate-950"
            >
              فهمت، لنبدأ العمل
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-3 sm:px-4 pt-5">
        {shareToast && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
            {shareToast}
          </div>
        )}

        {loading && !data && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 py-20 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="mt-3 text-sm font-bold text-slate-300">جاري تجهيز لوحة المدير المالي...</p>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            <div className="flex items-center gap-2 font-extrabold text-rose-300">
              <ShieldAlert className="h-5 w-5" />
              تنبيه
            </div>
            <p className="mt-2">{error}</p>
          </div>
        )}

        {data && kpis && env && (
          <>
            {/* شاشة البداية الذكية للحساب الجديد (تمنع صدمة العجز الوهمي قبل إدخال أول رقم) */}
            {isFreshAccount && activeTab === "pulse" && (
              <div className="mb-6 rounded-2xl border border-emerald-500/35 bg-gradient-to-l from-emerald-500/15 via-slate-900 to-slate-900 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-base">
                  <Sparkles className="h-5 w-5" />
                  مرحباً بك في {data.business.name}! جاهز لأول فحص حقيقي خلال 60 ثانية؟
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  حسابك جديد ومعزول بالكامل. لكي يبدأ المدير المالي في توزيع أرباحك وكشف أي تسريب بدقة، نفّذ واحدة من هاتين الخطوتين الآن:
                </p>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <a href="#z-report-form" className="rounded-xl border border-emerald-500/40 bg-slate-950 p-3.5 hover:border-emerald-400 transition">
                    <p className="font-extrabold text-emerald-400">1️⃣ أدخل مبيعات اليوم</p>
                    <p className="mt-1 text-slate-400">سجّل إغلاق أمس أو اليوم بالأسفل لترى الصناديق الـ 4 فوراً.</p>
                  </a>
                  <button
                    onClick={() => setActiveTab("scanner")}
                    className="text-right rounded-xl border border-amber-500/40 bg-slate-950 p-3.5 hover:border-amber-400 transition"
                  >
                    <p className="font-extrabold text-amber-300">2️⃣ صوّر أول فاتورة مورد</p>
                    <p className="mt-1 text-slate-400">جرّب ترجمة فاتورة وفصل الضريبة بالكاميرا في 8 ثوانٍ.</p>
                  </button>
                  <button
                    onClick={() => setActiveTab("simulator")}
                    className="text-right rounded-xl border border-sky-500/40 bg-slate-950 p-3.5 hover:border-sky-400 transition"
                  >
                    <p className="font-extrabold text-sky-300">3️⃣ اختبر محاكي القرارات</p>
                    <p className="mt-1 text-slate-400">احسب أثر أي خصم أو شراء جملة قبل أن تخسر كاشك.</p>
                  </button>
                </div>
              </div>
            )}

            {/* الشاشة 1: النبض اليومي والصناديق الـ 4 */}
            {activeTab === "pulse" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                    <p className="text-[11px] sm:text-xs text-slate-400">المبيعات ({data.diagnostic.period_days} يوم)</p>
                    <p className="mt-1.5 text-lg sm:text-2xl font-extrabold text-white">{fmt(kpis.gross_sales_local, currency)}</p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-400">≈ ${kpis.gross_sales_usd.toLocaleString("en-US")}</p>
                  </div>

                  <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] sm:text-xs text-rose-200">النزيف القابل للاسترداد</p>
                      <Flame className="h-4 w-4 text-rose-400 shrink-0" />
                    </div>
                    <p className="mt-1.5 text-lg sm:text-2xl font-extrabold text-rose-300">{fmt(kpis.total_bleeding_local, currency)}</p>
                    <p className="mt-1 text-[11px] text-rose-200/80">≈ ${kpis.total_bleeding_usd.toLocaleString("en-US")}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                    <p className="text-[11px] sm:text-xs text-slate-400">نقطة التعادل اليومية</p>
                    <p className="mt-1.5 text-lg sm:text-2xl font-extrabold text-amber-300">{fmt(kpis.daily_break_even_local, currency)}</p>
                    <p className="mt-1 text-[11px] text-slate-400">متوسطك: {fmt(kpis.avg_daily_sales_local, currency)}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                    <p className="text-[11px] sm:text-xs text-slate-400">أيام الأمان النقدي</p>
                    <p className={`mt-1.5 text-lg sm:text-2xl font-extrabold ${kpis.cash_runway_days < 30 ? "text-rose-400" : "text-emerald-400"}`}>
                      {kpis.cash_runway_days} يوماً
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">إيجار {kpis.rent_ratio_pct}% • أساسي {kpis.prime_cost_pct}%</p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* الصناديق الـ 4 */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white">توزيع كاش الليلة (الصناديق الـ 4)</h2>
                        <p className="text-xs text-slate-400">
                          {isFreshAccount
                            ? "بانتظار تسجيل أول يوم مبيعات لحساب الصناديق الحقيقية"
                            : `مبني على آخر إغلاق (${fmt(data.daily_envelopes.actual_cash_in, currency)})`}
                        </p>
                      </div>
                      <Wallet className="h-6 w-6 text-emerald-400 shrink-0" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 sm:p-4">
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-rose-300">🔴 {env.trust_vault.label_ar}</p>
                          <p className="mt-1 text-[11px] text-slate-300">
                            ضريبة: {fmt(env.trust_vault.breakdown.vat, currency)} • موردين: {fmt(env.trust_vault.breakdown.suppliers_cogs, currency)}
                          </p>
                        </div>
                        <span className="text-sm sm:text-lg font-extrabold text-rose-300 shrink-0">{fmt(env.trust_vault.amount, currency)}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:p-4">
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-amber-300">🟡 {env.fixed_bills_piggybank.label_ar}</p>
                          <p className="mt-1 text-[11px] text-slate-300">يشمل أعباء العمالة المخفية ({fmt(kpis.hidden_labor_iceberg_local, currency)}/شهر)</p>
                        </div>
                        <span className="text-sm sm:text-lg font-extrabold text-amber-300 shrink-0">{fmt(env.fixed_bills_piggybank.amount, currency)}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 sm:p-4">
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-sky-300">🔵 {env.owner_and_emergency.label_ar}</p>
                          <p className="mt-1 text-[11px] text-slate-300">راتبك المعتمد + 5% احتياطي طوارئ</p>
                        </div>
                        <span className="text-sm sm:text-lg font-extrabold text-sky-300 shrink-0">{fmt(env.owner_and_emergency.amount, currency)}</span>
                      </div>

                      <div
                        className={`flex items-center justify-between gap-2 rounded-xl border p-4 ${
                          isFreshAccount
                            ? "border-slate-700 bg-slate-950"
                            : env.true_free_profit.amount >= 0
                            ? "border-emerald-500/40 bg-emerald-500/15"
                            : "border-rose-500 bg-rose-600/20"
                        }`}
                      >
                        <div>
                          <p className="text-sm sm:text-base font-extrabold text-white">
                            {isFreshAccount
                              ? "⏳ بانتظار مبيعات اليوم"
                              : env.true_free_profit.amount >= 0
                              ? "🟢 الربح الصافي الحر اليوم"
                              : "🚨 عجز نقدي يومي حقيقي!"}
                          </p>
                          <p className="text-[11px] text-slate-300">
                            {isFreshAccount ? "أدخل مبيعات اليوم بالأسفل ليحسب ميزان ربحك الصافي" : "المبلغ الوحيد الحر بعد تغطية الالتزامات"}
                          </p>
                        </div>
                        <span
                          className={`text-base sm:text-xl font-extrabold shrink-0 ${
                            isFreshAccount ? "text-slate-400" : env.true_free_profit.amount >= 0 ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {isFreshAccount ? `0 ${currency}` : fmt(env.true_free_profit.amount, currency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* تسجيل إغلاق اليوم + سحب/مصروف */}
                  <div className="lg:col-span-5 space-y-5 print:hidden">
                    <form id="z-report-form" onSubmit={handleSaveDailySale} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3.5">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">تسجيل إغلاق اليوم السريع (Z-Report)</h3>
                        <p className="text-[11px] text-slate-400">أدخل أرقام الكاشير اليومية لتتحدث الصناديق فوراً</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="text-slate-300">الكاش ({currency})</span>
                          <input type="number" placeholder="0" value={cashInput} onChange={(e) => setCashInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">الشبكة / البطاقة</span>
                          <input type="number" placeholder="0" value={cardInput} onChange={(e) => setCardInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">مبيعات التوصيل</span>
                          <input type="number" placeholder="0" value={deliveryInput} onChange={(e) => setDeliveryInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">عمولة التوصيل</span>
                          <input type="number" placeholder="0" value={deliveryCommInput} onChange={(e) => setDeliveryCommInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                        </label>
                      </div>
                      <button type="submit" disabled={savingSale} className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                        {savingSale ? "جاري الحفظ..." : "احفظ الإغلاق ووزّع الصناديق الـ 4"}
                      </button>
                      {saleSavedMsg && <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-emerald-300">{saleSavedMsg}</p>}
                    </form>

                    <form onSubmit={handleSaveExpense} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                      <h3 className="text-sm font-extrabold text-amber-300">تسجيل سحب شخصي / مصروف طارئ</h3>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="text-slate-300">النوع</span>
                          <select value={expType} onChange={(e) => setExpType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                            <option value="owner_drawing">سحب شخصي للمالك</option>
                            <option value="maintenance">صيانة وطوارئ</option>
                            <option value="marketing">إعلانات وتسويق</option>
                            <option value="utilities">كهرباء / غاز / ماء</option>
                            <option value="other">مصروف آخر</option>
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-300">المبلغ ({currency})</span>
                          <input type="number" required placeholder="0" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                        </label>
                      </div>
                      <input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="وصف مختصر (اختياري)..." className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
                      <button type="submit" disabled={savingExp} className="w-full rounded-xl border border-amber-500/50 bg-amber-500/15 py-2.5 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition">
                        {savingExp ? "جاري التسجيل..." : "سجّل في الخزنة وحدث الرادار"}
                      </button>
                      {expSavedMsg && <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-amber-300">{expSavedMsg}</p>}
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
                    <h2 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-amber-300">
                      <TrendingDown className="h-5 w-5" />
                      رادار التضخم الصامت (موردون رفعوا أسعارهم عليك)
                    </h2>
                    <div className="grid gap-3 md:grid-cols-2">
                      {data.price_hike_alerts.map((a) => (
                        <div key={a.id} className="rounded-xl border border-amber-500/30 bg-slate-950 p-4">
                          <p className="font-bold text-amber-200 text-sm">{a.title_ar}</p>
                          <p className="mt-1 text-xs text-slate-300">{a.message_ar}</p>
                          <p className="mt-2 text-xs font-extrabold text-rose-400">الأثر: {fmt(a.impact_local, currency)} (${a.impact_usd})</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h2 className="text-base sm:text-lg font-extrabold text-white">رادار القتلة الماليين (مرتبة حسب الأثر)</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.diagnostic.alerts.map((alert, i) => (
                      <div
                        key={`${alert.killer_code}-${i}`}
                        className={`rounded-2xl border p-4 sm:p-5 ${
                          alert.severity === "critical"
                            ? "border-rose-500/40 bg-rose-500/10"
                            : alert.severity === "warning"
                            ? "border-amber-500/35 bg-amber-500/10"
                            : "border-sky-500/30 bg-sky-500/10"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className={`h-5 w-5 shrink-0 ${alert.severity === "critical" ? "text-rose-400" : alert.severity === "warning" ? "text-amber-400" : "text-sky-400"}`} />
                            <h3 className="text-sm font-extrabold text-white">{alert.title_ar}</h3>
                          </div>
                          <span className="shrink-0 rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                            {fmt(alert.impact_local, currency)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">{alert.message_ar}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                  <h2 className="mb-4 flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    سجل الفواتير المحللة والمترجمة
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2 px-2">التاريخ</th>
                          <th className="py-2 px-2">المورد</th>
                          <th className="py-2 px-2">الملخص المترجم</th>
                          <th className="py-2 px-2">الضريبة</th>
                          <th className="py-2 px-2">الإجمالي</th>
                          <th className="py-2 px-2">الدقة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {data.recent_invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-800/40">
                            <td className="py-2.5 px-2 text-slate-300 whitespace-nowrap">{inv.invoice_date}</td>
                            <td className="py-2.5 px-2 font-bold text-white">{inv.supplier_name_raw}</td>
                            <td className="py-2.5 px-2 text-slate-300">{inv.translated_summary_ar}</td>
                            <td className="py-2.5 px-2 text-amber-300 whitespace-nowrap">{fmt(inv.vat_amount_local, currency)}</td>
                            <td className="py-2.5 px-2 font-extrabold text-white whitespace-nowrap">{fmt(inv.total_local, currency)}</td>
                            <td className="py-2.5 px-2">
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${inv.verification_status === "verified" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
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

            {/* الشاشة 3: محاكي القرارات "اسأل قبل ما تغلط" */}
            {activeTab === "simulator" && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-7 space-y-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-white">محاكي القرارات «اسأل قبل ما تغلط»</h2>
                    <p className="text-xs text-slate-400">اختبر أي خصم أو عرض شراء جملة قبل أن تخسر كاشك</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setSimType("discount")} className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${simType === "discount" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950 text-slate-300"}`}>
                      1. فخ الخصم للزبائن
                    </button>
                    <button onClick={() => setSimType("bulk_purchase")} className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${simType === "bulk_purchase" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950 text-slate-300"}`}>
                      2. شراء جملة من مورد
                    </button>
                  </div>

                  {simType === "discount" ? (
                    <div className="space-y-4 text-xs sm:text-sm">
                      <label className="block space-y-1">
                        <div className="flex justify-between"><span className="text-slate-300">سعر البيع الحالي ({currency})</span><span className="font-bold text-white">{simPrice}</span></div>
                        <input type="number" value={simPrice} onChange={(e) => setSimPrice(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between"><span className="text-slate-300">التكلفة المباشرة ({currency})</span><span className="font-bold text-amber-300">{simCost}</span></div>
                        <input type="number" value={simCost} onChange={(e) => setSimCost(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between"><span className="text-slate-300">نسبة الخصم المقترحة</span><span className="font-bold text-rose-400">{simDiscountPct}%</span></div>
                        <input type="range" min={5} max={40} value={simDiscountPct} onChange={(e) => setSimDiscountPct(Number(e.target.value))} className="w-full accent-rose-500" />
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <label className="space-y-1"><span className="text-slate-300">قيمة الصفقة ({currency})</span><input type="number" value={simOrderAmt} onChange={(e) => setSimOrderAmt(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></label>
                      <label className="space-y-1"><span className="text-slate-300">خصم المورد (%)</span><input type="number" value={simSupDisc} onChange={(e) => setSimSupDisc(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></label>
                      <label className="space-y-1"><span className="text-slate-300">الكاش الحر بيدك</span><input type="number" value={simFreeCash} onChange={(e) => setSimFreeCash(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></label>
                      <label className="space-y-1"><span className="text-slate-300">فواتير خلال 15 يوماً</span><input type="number" value={simUpcomingBills} onChange={(e) => setSimUpcomingBills(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></label>
                    </div>
                  )}

                  <button onClick={handleRunSimulation} disabled={simLoading} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400">
                    {simLoading ? "جاري الحساب..." : "احسب القرار الآن"}
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-5 flex flex-col justify-center">
                  {!simResult ? (
                    <div className="text-center text-slate-400 space-y-2 py-8">
                      <Calculator className="mx-auto h-10 w-10 text-slate-600" />
                      <p className="text-sm font-bold text-slate-300">اضغط «احسب القرار الآن» ليرد عليك المدير المالي بالأحمر أو الأخضر</p>
                    </div>
                  ) : (
                    <div className={`rounded-2xl border p-5 space-y-3 ${simResult.verdict === "red" ? "border-rose-500 bg-rose-500/15" : simResult.verdict === "amber" ? "border-amber-500 bg-amber-500/15" : "border-emerald-500 bg-emerald-500/15"}`}>
                      <p className="text-base sm:text-lg font-extrabold text-white">{simResult.headline_ar}</p>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-200">{simResult.details_ar}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* الشاشة 4: قارئ الفواتير (AI) */}
            {activeTab === "scanner" && (
              <div className="grid gap-6 lg:grid-cols-12">
                <form onSubmit={handleUploadInvoice} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-5 space-y-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-white">صوّر أو ارفع فاتورتك الآن (تركية أو عربية)</h2>
                    <p className="mt-1 text-xs text-slate-400">يقرؤها Mizan AI، يترجمها للعربية، يفصل الضريبة، ويكشف ارتفاع أسعار الموردين في 8 ثوانٍ.</p>
                  </div>
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950 p-7 text-center cursor-pointer hover:border-emerald-500/60 transition">
                    <Upload className="h-9 w-9 text-emerald-400" />
                    <span className="mt-3 text-sm font-bold text-white">{selectedFile ? selectedFile.name : "اضغط لالتقاط صورة بالكاميرا أو اختيار فاتورة"}</span>
                    <input type="file" accept="image/*" capture="environment" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="hidden" />
                  </label>
                  <button type="submit" disabled={!selectedFile || parsingInvoice} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                    {parsingInvoice ? "جاري القراءة والترجمة..." : "حلّل وترجم الفاتورة الآن"}
                  </button>
                  {parseError && <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">❌ {parseError}</div>}
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-7">
                  {!parseResult ? (
                    <div className="flex h-full flex-col items-center justify-center py-10 text-center text-slate-400">
                      <CheckCircle2 className="h-10 w-10 text-slate-700" />
                      <p className="mt-3 text-sm font-bold text-slate-300">ستظهر هنا بطاقة الفاتورة التنفيذية المترجمة للعربية مع جدول الأصناف والضريبة</p>
                    </div>
                  ) : (
                    <InvoiceResultCard result={parseResult} />
                  )}
                </div>
              </div>
            )}

            {/* الشاشة 5: إعدادات المنشأة */}
            {activeTab === "settings" && (
              <form onSubmit={handleSaveSettings} className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-white">إعدادات {data.business.name}</h2>
                    <p className="text-xs text-slate-400">أي تعديل يعيد حساب الصناديق الـ 4 ونقطة التعادل فوراً</p>
                  </div>
                  <Settings className="h-6 w-6 text-emerald-400" />
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
                  <label className="space-y-1"><span className="text-slate-300">الإيجار الشهري ({currency})</span><input type="number" value={setRent} onChange={(e) => setSetRent(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1"><span className="text-slate-300">إجمالي الرواتب الأساسية</span><input type="number" value={setPayroll} onChange={(e) => setSetPayroll(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1"><span className="text-slate-300">مصاريف ثابتة شهرية</span><input type="number" value={setOverhead} onChange={(e) => setSetOverhead(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1"><span className="text-slate-300">راتب المالك الشهري</span><input type="number" value={setOwnerSalary} onChange={(e) => setSetOwnerSalary(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1"><span className="text-slate-300">السيولة الاحتياطية الحالية</span><input type="number" value={setCashReserve} onChange={(e) => setSetCashReserve(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1"><span className="text-slate-300">نسبة الضريبة (KDV / VAT %)</span><input type="number" step="0.5" value={setVatRate} onChange={(e) => setSetVatRate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                  <label className="space-y-1 sm:col-span-2"><span className="text-slate-300">رقم واتساب المالك (لتلقي تقارير Mizan CFO)</span><input value={setWhatsapp} onChange={(e) => setSetWhatsapp(e.target.value)} placeholder="905XXXXXXXXX" dir="ltr" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
                </div>
                <button type="submit" disabled={savingSettings} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                  {savingSettings ? "جاري الحفظ..." : "حفظ الإعدادات وتحديث الحسابات"}
                </button>
                {settingsMsg && <p className="rounded-xl bg-slate-950 p-3 text-xs font-bold text-emerald-300">{settingsMsg}</p>}
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}