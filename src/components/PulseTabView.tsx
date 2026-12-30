"use client";

import { CalendarRange, Flame, Mic, RefreshCw, Sparkles, Wallet } from "lucide-react";
import { ProfitWaterfallCard } from "./ProfitWaterfallCard";
import { ExecutivePulseHero } from "./ExecutivePulseHero";
import { ExecutiveCharts } from "./ExecutiveCharts";
import { CfoStatementsCard } from "./CfoStatementsCard";
import { fmtMoney, OverviewData, TabKey } from "./DashboardExtraTabs";

const PERIOD_OPTIONS: Array<{ key: "7d" | "30d" | "90d" | "365d"; label: string }> = [
  { key: "7d", label: "أسبوعي (7 أيام)" },
  { key: "30d", label: "شهري (30 يوماً)" },
  { key: "90d", label: "ربع سنوي" },
  { key: "365d", label: "سنوي" },
];

export function PulseTabView({
  data,
  currency,
  isFreshAccount,
  period,
  setPeriod,
  loading,
  waCfoUrl,
  onNavigateTab,
  onOpenQuickRecord,
  onPrintPdf,
}: {
  data: OverviewData;
  currency: string;
  isFreshAccount: boolean;
  period: "7d" | "30d" | "90d" | "365d";
  setPeriod: (p: "7d" | "30d" | "90d" | "365d") => void;
  loading: boolean;
  waCfoUrl: string;
  onNavigateTab: (t: TabKey) => void;
  onOpenQuickRecord: (tab: "sale" | "expense") => void;
  onPrintPdf: () => void;
}) {
  const kpis = data.diagnostic.kpis;
  const env = data.daily_envelopes.envelopes;
  const analytics = data.analytics;

  return (
    <div className="space-y-6">
      {isFreshAccount && (
        <div className="rounded-3xl border border-emerald-500/35 bg-gradient-to-l from-emerald-500/15 via-slate-900 to-slate-900 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-base sm:text-lg">
                <Sparkles className="h-5 w-5" />
                مرحباً بك في {data.business.name}!
              </div>
              <p className="mt-1 text-xs text-slate-300">
                ابدأ بخطوة واحدة فقط ليظهر شلال أرباحك ودرجة صحة مشروعك وتوقعات الـ 30 يوماً:
              </p>
            </div>
            <a
              href={waCfoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Mic className="h-4 w-4" />
              تحدث بالصوت على واتساب
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <button
              type="button"
              onClick={() => onOpenQuickRecord("sale")}
              className="text-right rounded-2xl border border-emerald-500/40 bg-slate-950 p-4 hover:border-emerald-400 transition"
            >
              <p className="font-extrabold text-emerald-400">1️⃣ سجّل مبيعات أو مشتريات كاش</p>
              <p className="mt-1 text-slate-400">حتى بدون فاتورة مطبوعة — لتوزيع الصناديق الـ 4 فوراً.</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("scanner")}
              className="text-right rounded-2xl border border-amber-500/40 bg-slate-950 p-4 hover:border-amber-400 transition"
            >
              <p className="font-extrabold text-amber-300">2️⃣ ارفع ملف Excel أو فاتورة</p>
              <p className="mt-1 text-slate-400">استورد الشهر كاملاً من كاشيرك خلال 10 ثوانٍ.</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("simulator")}
              className="text-right rounded-2xl border border-sky-500/40 bg-slate-950 p-4 hover:border-sky-400 transition"
            >
              <p className="font-extrabold text-sky-300">3️⃣ افحص تسعير أصنافك</p>
              <p className="mt-1 text-slate-400">اكشف خسارة تطبيقات التوصيل والخصومات في ثوانٍ.</p>
            </button>
          </div>
        </div>
      )}

      {/* شريط تبديل الفترة المالية للـ CFO */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 print:hidden">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-200">
          <CalendarRange className="h-4 w-4 text-emerald-400" />
          <span>الفترة المالية للتقرير:</span>
          {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setPeriod(opt.key)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition ${
                period === opt.key
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <ExecutivePulseHero
        businessName={data.business.name}
        currency={currency}
        health={analytics?.health_score}
        rescuePlan={analytics?.rescue_plan}
        completenessNote={analytics?.data_completeness?.note_ar}
        onNavigateTab={onNavigateTab}
      />

      <ProfitWaterfallCard
        currency={currency}
        periodDays={analytics?.period_meta?.effective_days || data.diagnostic.period_days}
        isFreshAccount={isFreshAccount}
        truePnl={analytics?.true_pnl}
        business={data.business}
        kpis={kpis}
      />

      {!isFreshAccount && (
        <CfoStatementsCard
          businessName={data.business.name}
          currency={currency}
          periodMeta={analytics?.period_meta}
          comparison={analytics?.period_comparison}
          cashFlow={analytics?.cash_flow_statement}
          forecast={analytics?.forecast_30d}
          onPrintPdf={onPrintPdf}
        />
      )}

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
                {isFreshAccount
                  ? "بانتظار تسجيل أول يوم مبيعات"
                  : `مبني على آخر إغلاق (${fmtMoney(data.daily_envelopes.actual_cash_in, currency)})`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenQuickRecord("sale")}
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
              <p className="text-[11px] text-slate-300">
                ضريبة: {fmtMoney(env.trust_vault.breakdown.vat, currency)} • موردين: {fmtMoney(env.trust_vault.breakdown.suppliers_cogs, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-1">
              <p className="text-xs font-bold text-amber-300">🟡 {env.fixed_bills_piggybank.label_ar}</p>
              <p className="text-lg font-extrabold text-amber-200">{fmtMoney(env.fixed_bills_piggybank.amount, currency)}</p>
              <p className="text-[11px] text-slate-300">
                يشمل العمالة المخفية ({fmtMoney(kpis.hidden_labor_iceberg_local, currency)}/شهر)
              </p>
            </div>
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 space-y-1">
              <p className="text-xs font-bold text-sky-300">🔵 {env.owner_and_emergency.label_ar}</p>
              <p className="text-lg font-extrabold text-sky-200">{fmtMoney(env.owner_and_emergency.amount, currency)}</p>
              <p className="text-[11px] text-slate-300">راتبك المعتمد + 5% احتياطي طوارئ</p>
            </div>
            <div
              className={`rounded-xl border p-3.5 space-y-1 ${
                isFreshAccount
                  ? "border-slate-700 bg-slate-950"
                  : env.true_free_profit.amount >= 0
                    ? "border-emerald-500/40 bg-emerald-500/15"
                    : "border-rose-500 bg-rose-600/20"
              }`}
            >
              <p className="text-xs font-extrabold text-white">
                {isFreshAccount
                  ? "⏳ بانتظار مبيعات اليوم"
                  : env.true_free_profit.amount >= 0
                    ? "🟢 الربح الصافي الحر اليوم"
                    : "🚨 عجز نقدي يومي حقيقي!"}
              </p>
              <p
                className={`text-lg font-extrabold ${
                  isFreshAccount
                    ? "text-slate-400"
                    : env.true_free_profit.amount >= 0
                      ? "text-emerald-300"
                      : "text-rose-300"
                }`}
              >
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
              <p className="text-[11px] text-slate-300">
                إيجار {kpis.rent_ratio_pct}% • أساسي {kpis.prime_cost_pct}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}