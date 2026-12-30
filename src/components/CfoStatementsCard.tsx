"use client";

import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  Printer,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

export interface PeriodMeta {
  period_key: "7d" | "30d" | "90d" | "365d";
  label_ar: string;
  requested_days: number;
  effective_days: number;
}

export interface PeriodComparisonData {
  has_previous_data: boolean;
  prev_top_line: number;
  prev_gross_margin_pct: number;
  prev_ebitda: number;
  prev_net_profit: number;
  top_line_delta_pct: number;
  gross_margin_delta_pts: number;
  ebitda_delta_local: number;
  net_profit_delta_local: number;
  summary_ar: string;
}

export interface CashFlowData {
  cash_in_gross: number;
  vat_isolated: number;
  cash_out_suppliers_and_cogs: number;
  cash_out_operating: number;
  operating_cash_flow: number;
  cash_out_owner_drawings: number;
  accrued_hidden_labor_reserve: number;
  net_cash_movement: number;
  net_cash_movement_usd: number;
  accounting_net_profit: number;
  paper_vs_cash_gap: number;
  explanation_ar: string;
}

export interface Forecast30dData {
  risk_level: "neutral" | "safe" | "watch" | "danger";
  current_cash_reserve: number;
  daily_net_cash_rate: number;
  projected_30d_change: number;
  projected_cash_in_30d: number;
  projected_cash_in_30d_usd: number;
  days_until_zero: number | null;
  monthly_fixed_obligations: number;
  headline_ar: string;
  warnings_ar: string[];
  checkpoints: Array<{ label: string; day: number; cash: number }>;
}

function fmt(n: number | undefined | null, currency: string) {
  return `${Math.round(Number(n || 0)).toLocaleString("en-US")} ${currency}`;
}

export function CfoStatementsCard({
  businessName,
  currency,
  periodMeta,
  comparison,
  cashFlow,
  forecast,
  onPrintPdf,
}: {
  businessName: string;
  currency: string;
  periodMeta?: PeriodMeta;
  comparison?: PeriodComparisonData;
  cashFlow?: CashFlowData;
  forecast?: Forecast30dData;
  onPrintPdf: () => void;
}) {
  if (!cashFlow && !forecast) return null;

  const risk = forecast?.risk_level || "neutral";
  const riskStyle =
    risk === "danger"
      ? { box: "border-rose-500/60 bg-rose-500/10", badge: "bg-rose-500 text-white", label: "خطر سيولة وشيك", Icon: AlertOctagon }
      : risk === "watch"
        ? { box: "border-amber-500/50 bg-amber-500/10", badge: "bg-amber-500 text-slate-950", label: "تحت المراقبة", Icon: AlertTriangle }
        : risk === "safe"
          ? { box: "border-emerald-500/45 bg-emerald-500/10", badge: "bg-emerald-500 text-slate-950", label: "مسار نقدي آمن", Icon: CheckCircle2 }
          : { box: "border-slate-700 bg-slate-900", badge: "bg-slate-700 text-slate-200", label: "بانتظار البيانات", Icon: CalendarRange };

  const RiskIcon = riskStyle.Icon;

  return (
    <section className="space-y-5">
      {/* شريط عنوان تقرير الـ CFO الدوري + زر طباعة PDF تنفيذي */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm sm:text-base font-extrabold text-white">
              ملف المدير المالي التنفيذي (CFO) — {businessName}
            </h2>
          </div>
          <p className="text-[11px] text-slate-400">
            الفترة المعروضة: <strong className="text-slate-200">{periodMeta?.label_ar || "شهري (30 يوماً)"}</strong>
            {periodMeta ? ` (بيانات فعلية لـ ${periodMeta.effective_days} يوماً)` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onPrintPdf}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition print:hidden"
        >
          <Printer className="h-4 w-4" />
          طباعة تقرير الـ CFO (PDF)
        </button>
      </div>

      {/* مقارنة الأداء بالفترة السابقة */}
      {comparison && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-extrabold text-white">
              مقارنة الأداء بالفترة السابقة ({periodMeta?.label_ar || "الفترة"})
            </h3>
            {comparison.has_previous_data && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  comparison.top_line_delta_pct >= 0
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-rose-500/15 text-rose-300"
                }`}
              >
                {comparison.top_line_delta_pct >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                المبيعات {comparison.top_line_delta_pct >= 0 ? "+" : ""}
                {comparison.top_line_delta_pct}%
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{comparison.summary_ar}</p>
          {comparison.has_previous_data && (
            <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <p className="text-[10.5px] text-slate-400">تغيّر هامش المجمل</p>
                <p className={`mt-1 font-extrabold ${comparison.gross_margin_delta_pts >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {comparison.gross_margin_delta_pts >= 0 ? "+" : ""}
                  {comparison.gross_margin_delta_pts} نقطة
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <p className="text-[10.5px] text-slate-400">تغيّر EBITDA</p>
                <p className={`mt-1 font-extrabold ${comparison.ebitda_delta_local >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {comparison.ebitda_delta_local >= 0 ? "+" : ""}
                  {fmt(comparison.ebitda_delta_local, currency)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <p className="text-[10.5px] text-slate-400">تغيّر صافي الربح</p>
                <p className={`mt-1 font-extrabold ${comparison.net_profit_delta_local >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {comparison.net_profit_delta_local >= 0 ? "+" : ""}
                  {fmt(comparison.net_profit_delta_local, currency)}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 1. بيان التدفق النقدي الحقيقي (Cash Flow Statement) */}
        {cashFlow && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                  <Wallet className="h-4 w-4 text-sky-400" />
                  بيان التدفق النقدي الحقيقي (Cash Flow)
                </h3>
                <p className="text-[11px] text-slate-400">الفرق بين «الربح الورقي» و«الكاش الفعلي في الخزنة»</p>
              </div>
              <span
                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${
                  cashFlow.net_cash_movement >= 0 ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
                }`}
              >
                {cashFlow.net_cash_movement >= 0 ? "+" : ""}
                {fmt(cashFlow.net_cash_movement, currency)}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                  الكاش الداخل الفعلي (بعد عمولة التوصيل)
                </span>
                <span className="font-extrabold text-emerald-300">{fmt(cashFlow.cash_in_gross, currency)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ArrowDownRight className="h-3.5 w-3.5 text-rose-400" />
                  أمانة الضريبة المعزولة (VAT/KDV)
                </span>
                <span className="font-bold text-rose-300">− {fmt(cashFlow.vat_isolated, currency)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ArrowDownRight className="h-3.5 w-3.5 text-amber-400" />
                  المدفوع للموردين والمشتريات النقدية والتغليف
                </span>
                <span className="font-bold text-amber-300">− {fmt(cashFlow.cash_out_suppliers_and_cogs, currency)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ArrowDownRight className="h-3.5 w-3.5 text-sky-400" />
                  مصاريف التشغيل النقدية (إيجار + رواتب + فواتير)
                </span>
                <span className="font-bold text-sky-300">− {fmt(cashFlow.cash_out_operating, currency)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
                <span className="font-extrabold text-white">صافي التدفق التشغيلي (Operating Cash Flow)</span>
                <span className={`font-extrabold ${cashFlow.operating_cash_flow >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                  {fmt(cashFlow.operating_cash_flow, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                <span className="text-slate-300">سحوبات وراتب المالك النقدية</span>
                <span className="font-bold text-indigo-300">− {fmt(cashFlow.cash_out_owner_drawings, currency)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
                <span className="text-amber-200">التزام عمالة مؤجل (غير مدفوع كاش اليوم)</span>
                <span className="font-bold text-amber-300">{fmt(cashFlow.accrued_hidden_labor_reserve, currency)}</span>
              </div>
            </div>

            <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11.5px] leading-relaxed text-slate-300">
              💡 {cashFlow.explanation_ar}
            </p>
          </div>
        )}

        {/* 2. رادار التنبؤ المستقبلي لـ 30 يوماً (Predictive Cash & Risk Forecast) */}
        {forecast && (
          <div className={`rounded-2xl border p-5 lg:col-span-6 space-y-4 ${riskStyle.box}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                  <RiskIcon className="h-4 w-4 text-white" />
                  رادار التنبؤ النقدي للـ 30 يوماً القادمة
                </h3>
                <p className="text-[11px] text-slate-300">استباق أزمة السيولة قبل موعد الإيجار والرواتب والضريبة</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${riskStyle.badge}`}>
                {riskStyle.label}
              </span>
            </div>

            <p className="text-xs sm:text-sm font-extrabold leading-relaxed text-white">
              {forecast.headline_ar}
            </p>

            {/* خط زمني لتوقع الكاش في 4 محطات */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              {forecast.checkpoints.map((cp) => (
                <div key={cp.day} className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                  <p className="text-[10.5px] font-bold text-slate-400">{cp.label}</p>
                  <p className={`mt-1 text-xs sm:text-sm font-extrabold ${cp.cash >= 0 ? "text-emerald-300" : "text-rose-400"}`}>
                    {fmt(cp.cash, currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="rounded-xl bg-slate-950/80 p-3">
                <span className="text-slate-400">معدل التغيّر اليومي للكاش</span>
                <p className={`mt-0.5 font-extrabold ${forecast.daily_net_cash_rate >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                  {forecast.daily_net_cash_rate >= 0 ? "+" : ""}
                  {fmt(forecast.daily_net_cash_rate, currency)} / يوم
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/80 p-3">
                <span className="text-slate-400">الالتزامات الثابتة الشهرية</span>
                <p className="mt-0.5 font-extrabold text-amber-300">
                  {fmt(forecast.monthly_fixed_obligations, currency)}
                </p>
              </div>
            </div>

            {forecast.warnings_ar.length > 0 && (
              <ul className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-950/80 p-3 text-[11.5px] text-slate-200">
                {forecast.warnings_ar.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-extrabold">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}