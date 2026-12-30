"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ProfitWaterfallCard } from "./ProfitWaterfallCard";
import { ExecutivePulseHero } from "./ExecutivePulseHero";
import { ExecutiveCharts } from "./ExecutiveCharts";
import { MenuProfitXray } from "./MenuProfitXray";
import { QuickGuideModal, QuickRecordModal } from "./DashboardModals";
import {
  fmtMoney,
  OverviewData,
  RadarTab,
  ScannerTab,
  SettingsTab,
  SimulatorTab,
  TabKey,
} from "./DashboardExtraTabs";
import {
  Activity, Building2, Calculator, Camera, CreditCard, Flame, HelpCircle,
  LogOut, Mic, Plus, Radar, RefreshCw, Settings, Share2, ShieldAlert,
  Sparkles, Wallet,
} from "lucide-react";

const DEMO_BUSINESSES = [
  { id: "11111111-1111-4111-8111-111111111101", label: "🇹🇷 مطعم الشام — بورصة (TRY)" },
  { id: "11111111-1111-4111-8111-111111111102", label: "🇸🇦 مطعم الدرعية — الرياض (SAR)" },
];
const MIZAN_CFO_WHATSAPP = "905363191820";

function getSupabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );
}

async function getFreshToken(): Promise<string> {
  const { data } = await getSupabaseBrowser().auth.getSession();
  return data.session?.access_token || "";
}

export function DashboardClient({ mode = "live" }: { mode?: "live" | "demo" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = mode === "demo";

  const [bizId, setBizId] = useState<string>(
    isDemo ? searchParams.get("biz") || DEMO_BUSINESSES[0].id : searchParams.get("biz") || ""
  );
  const [myBusinesses, setMyBusinesses] = useState<Array<{ id: string; name: string; base_currency: string }>>([]);
  const [authReady, setAuthReady] = useState<boolean>(isDemo);
  const [activeTab, setActiveTab] = useState<TabKey>("pulse");
  const [simSubTab, setSimSubTab] = useState<"xray" | "decision">("xray");
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [showRecordModal, setShowRecordModal] = useState<boolean>(false);
  const [recordTab, setRecordTab] = useState<"sale" | "expense">("sale");
  const [shareToast, setShareToast] = useState<string>("");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isDemo) {
      const q = searchParams.get("biz");
      setBizId(q && DEMO_BUSINESSES.some((d) => d.id === q) ? q : DEMO_BUSINESSES[0].id);
      setAuthReady(true);
      return;
    }
    async function initLiveSession() {
      const token = await getFreshToken();
      if (!token) { router.replace("/start?mode=login"); return; }
      const res = await fetch("/api/mizan/my-businesses", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();
      const list = Array.isArray(json.businesses) ? json.businesses : [];
      if (list.length === 0) { router.replace("/start?step=setup"); return; }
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
      if (!isDemo) {
        const token = await getFreshToken();
        if (token) headers.Authorization = `Bearer ${token}`;
      }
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
      }
    } catch {
      setError("حدث خطأ غير متوقع أثناء الاتصال بالخادم.");
    } finally {
      setLoading(false);
    }
  }, [authReady, bizId, isDemo]);

  useEffect(() => { fetchOverview(); }, [fetchOverview]);

  async function handleLogout() {
    await getSupabaseBrowser().auth.signOut();
    router.replace("/");
  }

  function openQuickRecord(tab: "sale" | "expense" = "sale") {
    setRecordTab(tab);
    setShowRecordModal(true);
  }

  async function handleShareOrPrintReport() {
    if (!data) return;
    const cur = data.business.base_currency;
    const k = data.diagnostic.kpis;
    const pnl = data.analytics?.true_pnl;
    const h = data.analytics?.health_score;
    const summary = [
      `📊 تقرير المدير المالي — ${data.business.name}`,
      h && h.score !== null ? `🩺 درجة صحة المشروع: ${h.score}/100 (${h.grade_ar})` : "",
      `💰 المبيعات (Top Line): ${fmtMoney(pnl?.top_line ?? k.gross_sales_local, cur)}`,
      pnl ? `📈 مجمل الربح: ${fmtMoney(pnl.gross_profit, cur)} (${pnl.gross_margin_pct}%) | EBITDA: ${fmtMoney(pnl.ebitda, cur)}` : "",
      pnl ? `🟢 صافي الربح النهائي: ${fmtMoney(pnl.net_profit, cur)}` : "",
      `🔥 النزيف القابل للاسترداد: ${fmtMoney(k.total_bleeding_local, cur)}`,
      `⚖️ نقطة التعادل اليومية: ${fmtMoney(k.daily_break_even_local, cur)}`,
    ].filter(Boolean).join("\n");

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && typeof navigator !== "undefined" && navigator.share) {
      try { await navigator.share({ title: `تقرير ${data.business.name}`, text: summary }); return; } catch {}
    }
    if (isMobile) {
      await navigator.clipboard?.writeText(summary).catch(() => null);
      setShareToast("✅ تم نسخ التقرير التنفيذي؛ الصقه وشاركه في واتساب فوراً!");
      setTimeout(() => setShareToast(""), 3500);
      return;
    }
    window.print();
  }

  const currency = data?.business.base_currency || "TRY";
  const kpis = data?.diagnostic.kpis;
  const env = data?.daily_envelopes.envelopes;
  const analytics = data?.analytics;
  const isFreshAccount = !isDemo && Boolean(data) && (
    analytics ? !analytics.has_activity : Number(kpis?.gross_sales_local || 0) === 0 && (data?.recent_invoices?.length || 0) === 0
  );
  const waCfoUrl = `https://wa.me/${MIZAN_CFO_WHATSAPP}?text=${encodeURIComponent("تقرير")}`;

  const navItems: Array<{ id: TabKey; shortLabel: string; label: string; icon: typeof Activity }> = [
    { id: "pulse", shortLabel: "الأرباح", label: "1. البوصلة والأرباح", icon: Activity },
    { id: "radar", shortLabel: "الرادار", label: "2. رادار القتلة الـ 11", icon: Radar },
    { id: "simulator", shortLabel: "التسعير", label: "3. التسعير والمحاكي", icon: Calculator },
    { id: "scanner", shortLabel: "فاتورة", label: "4. قارئ الفواتير (AI)", icon: Camera },
    { id: "settings", shortLabel: "إعدادات", label: "5. إعدادات المنشأة", icon: Settings },
  ];

  const bizOptions = isDemo
    ? DEMO_BUSINESSES
    : myBusinesses.map((b) => ({ id: b.id, label: `${b.name} (${b.base_currency})` }));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-32 md:pb-20">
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
                <p className="text-[11px] text-slate-400">1$ = {data.usd_rate.toFixed(2)} {currency}</p>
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
                  {bizOptions.map((b) => (
                    <option key={b.id} value={b.id} className="bg-slate-900 text-slate-100">{b.label}</option>
                  ))}
                </select>
              </div>
            )}
            <button type="button" onClick={() => setShowGuide(true)} title="دليل الاستخدام" className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 hover:border-emerald-500/60">
              <HelpCircle className="h-4 w-4 text-emerald-400" />
              <span className="hidden md:inline">دليل الاستخدام</span>
            </button>
            <Link href={`/billing?country=${data?.business.country_code || "TR"}`} className="inline-flex items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-500/15 px-2.5 py-2 text-xs font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition">
              <CreditCard className="h-4 w-4" />
              <span className="hidden sm:inline">الاشتراك</span>
            </Link>
            <button type="button" onClick={handleShareOrPrintReport} title="مشاركة أو PDF" className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-2.5 sm:px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400">
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">مشاركة / PDF</span>
            </button>
            {!isDemo && (
              <button type="button" onClick={handleLogout} title="خروج" className="inline-flex items-center rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-rose-400">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="mx-auto hidden md:flex max-w-7xl items-center justify-between gap-2 px-4 pb-3">
          <div className="flex gap-2">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === tab.id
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
          <button
            type="button"
            onClick={() => openQuickRecord("sale")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
          >
            <Plus className="h-4 w-4" />
            تسجيل مبيعات / مصروف
          </button>
        </div>
      </header>

      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-lg md:hidden print:hidden">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  isActive ? "text-emerald-400 bg-emerald-500/10" : "text-slate-400"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {data && (
        <button
          type="button"
          onClick={() => openQuickRecord("sale")}
          className="fixed bottom-20 left-4 md:bottom-6 md:left-6 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-2xl shadow-emerald-500/35 hover:bg-emerald-400 transition print:hidden"
        >
          <Plus className="h-5 w-5" />
          <span>تسجيل يومي</span>
        </button>
      )}

      {data && (
        <QuickRecordModal
          open={showRecordModal}
          initialTab={recordTab}
          onClose={() => setShowRecordModal(false)}
          businessId={bizId}
          businessName={data.business.name}
          currency={currency}
          isDemo={isDemo}
          waCfoUrl={waCfoUrl}
          getFreshToken={getFreshToken}
          onSaved={fetchOverview}
        />
      )}

      <QuickGuideModal open={showGuide} onClose={() => setShowGuide(false)} waCfoUrl={waCfoUrl} />

      <main className="mx-auto max-w-7xl px-3 sm:px-4 pt-5">
        {shareToast && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
            {shareToast}
          </div>
        )}
        {loading && !data && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 py-20">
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
            {isFreshAccount && activeTab === "pulse" && (
              <div className="mb-6 rounded-3xl border border-emerald-500/35 bg-gradient-to-l from-emerald-500/15 via-slate-900 to-slate-900 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-base sm:text-lg">
                      <Sparkles className="h-5 w-5" />
                      مرحباً بك في {data.business.name}!
                    </div>
                    <p className="mt-1 text-xs text-slate-300">ابدأ بخطوة واحدة فقط ليظهر شلال أرباحك ودرجة صحة مشروعك فوراً:</p>
                  </div>
                  <a href={waCfoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400">
                    <Mic className="h-4 w-4" />
                    تحدث بالصوت على واتساب
                  </a>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <button type="button" onClick={() => openQuickRecord("sale")} className="text-right rounded-2xl border border-emerald-500/40 bg-slate-950 p-4 hover:border-emerald-400 transition">
                    <p className="font-extrabold text-emerald-400">1️⃣ سجّل مبيعات اليوم</p>
                    <p className="mt-1 text-slate-400">أدخل إغلاق اليوم في 30 ثانية لتوزيع الصناديق الـ 4.</p>
                  </button>
                  <button type="button" onClick={() => setActiveTab("scanner")} className="text-right rounded-2xl border border-amber-500/40 bg-slate-950 p-4 hover:border-amber-400 transition">
                    <p className="font-extrabold text-amber-300">2️⃣ ارفع أول فاتورة مورد</p>
                    <p className="mt-1 text-slate-400">تُترجم وتُفصل ضريبتها وتدخل في تكلفة COGS فوراً.</p>
                  </button>
                  <button type="button" onClick={() => setActiveTab("simulator")} className="text-right rounded-2xl border border-sky-500/40 bg-slate-950 p-4 hover:border-sky-400 transition">
                    <p className="font-extrabold text-sky-300">3️⃣ افحص تسعير أصنافك</p>
                    <p className="mt-1 text-slate-400">اكشف خسارة تطبيقات التوصيل والخصومات في ثوانٍ.</p>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "pulse" && (
              <div className="space-y-6">
                <ExecutivePulseHero
                  businessName={data.business.name}
                  currency={currency}
                  health={analytics?.health_score}
                  rescuePlan={analytics?.rescue_plan}
                  completenessNote={analytics?.data_completeness?.note_ar}
                  onNavigateTab={(t) => setActiveTab(t)}
                />

                <ProfitWaterfallCard
                  currency={currency}
                  periodDays={data.diagnostic.period_days}
                  isFreshAccount={isFreshAccount}
                  truePnl={analytics?.true_pnl}
                  business={data.business}
                  kpis={kpis}
                />

                {!isFreshAccount && (
                  <ExecutiveCharts
                    currency={currency}
                    trend={analytics?.daily_trend_30d}
                    breakdown={analytics?.cost_breakdown}
                  />
                )}

                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white">توزيع كاش الليلة (الصناديق الـ 4)</h2>
                        <p className="text-xs text-slate-400">
                          {isFreshAccount ? "بانتظار تسجيل أول يوم مبيعات" : `مبني على آخر إغلاق (${fmtMoney(data.daily_envelopes.actual_cash_in, currency)})`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openQuickRecord("sale")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-1.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition print:hidden"
                      >
                        <Wallet className="h-3.5 w-3.5" />
                        + تسجيل إغلاق اليوم
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-rose-300">🔴 {env.trust_vault.label_ar}</p>
                        <p className="text-lg font-extrabold text-rose-200">{fmtMoney(env.trust_vault.amount, currency)}</p>
                        <p className="text-[11px] text-slate-300">ضريبة: {fmtMoney(env.trust_vault.breakdown.vat, currency)} • موردين: {fmtMoney(env.trust_vault.breakdown.suppliers_cogs, currency)}</p>
                      </div>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-amber-300">🟡 {env.fixed_bills_piggybank.label_ar}</p>
                        <p className="text-lg font-extrabold text-amber-200">{fmtMoney(env.fixed_bills_piggybank.amount, currency)}</p>
                        <p className="text-[11px] text-slate-300">يشمل العمالة المخفية ({fmtMoney(kpis.hidden_labor_iceberg_local, currency)}/شهر)</p>
                      </div>
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-sky-300">🔵 {env.owner_and_emergency.label_ar}</p>
                        <p className="text-lg font-extrabold text-sky-200">{fmtMoney(env.owner_and_emergency.amount, currency)}</p>
                        <p className="text-[11px] text-slate-300">راتبك المعتمد + 5% احتياطي طوارئ</p>
                      </div>
                      <div className={`rounded-xl border p-3.5 space-y-1 ${isFreshAccount ? "border-slate-700 bg-slate-950" : env.true_free_profit.amount >= 0 ? "border-emerald-500/40 bg-emerald-500/15" : "border-rose-500 bg-rose-600/20"}`}>
                        <p className="text-xs font-extrabold text-white">
                          {isFreshAccount ? "⏳ بانتظار مبيعات اليوم" : env.true_free_profit.amount >= 0 ? "🟢 الربح الصافي الحر اليوم" : "🚨 عجز نقدي يومي حقيقي!"}
                        </p>
                        <p className={`text-lg font-extrabold ${isFreshAccount ? "text-slate-400" : env.true_free_profit.amount >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                          {isFreshAccount ? `0 ${currency}` : fmtMoney(env.true_free_profit.amount, currency)}
                        </p>
                        <p className="text-[11px] text-slate-300">المبلغ الوحيد الحر بعد تغطية كل الالتزامات</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:col-span-4">
                    <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] text-rose-200">النزيف القابل للاسترداد</p>
                        <Flame className="h-4 w-4 text-rose-400" />
                      </div>
                      <p className="mt-1 text-lg font-extrabold text-rose-300">{fmtMoney(kpis.total_bleeding_local, currency)}</p>
                      <p className="text-[11px] text-rose-200/80">≈ ${kpis.total_bleeding_usd.toLocaleString("en-US")}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <p className="text-[11px] text-slate-400">نقطة التعادل اليومية</p>
                      <p className="mt-1 text-lg font-extrabold text-amber-300">{fmtMoney(kpis.daily_break_even_local, currency)}</p>
                      <p className="text-[11px] text-slate-400">متوسطك: {fmtMoney(kpis.avg_daily_sales_local, currency)}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 col-span-2 lg:col-span-1">
                      <p className="text-[11px] text-slate-400">أيام الأمان النقدي ونسب الكفاءة</p>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <p className={`text-lg font-extrabold ${kpis.cash_runway_days < 30 ? "text-rose-400" : "text-emerald-400"}`}>
                          {kpis.cash_runway_days} يوماً
                        </p>
                        <p className="text-[11px] text-slate-300">إيجار {kpis.rent_ratio_pct}% • أساسي {kpis.prime_cost_pct}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "radar" && (
              <RadarTab data={data} currency={currency} isDemo={isDemo} bizId={bizId} getFreshToken={getFreshToken} onRefresh={fetchOverview} />
            )}

            {activeTab === "simulator" && (
              <div className="space-y-5">
                <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900 p-1 text-xs font-extrabold">
                  <button
                    type="button"
                    onClick={() => setSimSubTab("xray")}
                    className={`rounded-xl px-4 py-2 transition ${simSubTab === "xray" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"}`}
                  >
                    🔬 أشعة إكس لتسعير الصنف والتوصيل
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimSubTab("decision")}
                    className={`rounded-xl px-4 py-2 transition ${simSubTab === "decision" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"}`}
                  >
                    🧮 محاكي الخصم وشراء الجملة
                  </button>
                </div>

                {simSubTab === "xray" ? (
                  <MenuProfitXray
                    currency={currency}
                    vatRate={data.business.vat_rate}
                    countryCode={data.business.country_code}
                  />
                ) : (
                  <SimulatorTab currency={currency} />
                )}
              </div>
            )}

            {activeTab === "scanner" && (
              <ScannerTab bizId={bizId} isDemo={isDemo} getFreshToken={getFreshToken} onRefresh={fetchOverview} />
            )}
            {activeTab === "settings" && (
              <SettingsTab business={data.business} currency={currency} isDemo={isDemo} waCfoUrl={waCfoUrl} getFreshToken={getFreshToken} onRefresh={fetchOverview} />
            )}
          </>
        )}
      </main>
    </div>
  );
}