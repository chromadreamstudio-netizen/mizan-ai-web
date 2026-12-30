"use client";

import { useState } from "react";
import { ArrowDownLeft, ChevronDown, HelpCircle, Sparkles, TrendingUp } from "lucide-react";

export interface TruePnlData {
  period_days: number;
  top_line: number;
  top_line_usd: number;
  vat_vault: number;
  net_revenue: number;
  cogs: {
    total: number;
    supplier_purchases: number;
    delivery_commissions: number;
    delivery_packaging: number;
  };
  gross_profit: number;
  gross_margin_pct: number;
  opex: {
    total: number;
    rent: number;
    fixed_overhead: number;
    base_payroll: number;
    hidden_labor_iceberg: number;
    recorded_opex: number;
  };
  ebitda: number;
  ebitda_margin_pct: number;
  owner: {
    planned_salary: number;
    actual_drawings: number;
    excess_drawings: number;
    total_deducted: number;
  };
  net_profit: number;
  net_profit_usd: number;
  net_margin_pct: number;
  after_rescue: {
    recoverable_local: number;
    recoverable_usd: number;
    projected_net_profit: number;
    projected_net_margin_pct: number;
  };
}

export interface ProfitWaterfallProps {
  currency: string;
  periodDays: number;
  isFreshAccount: boolean;
  truePnl?: TruePnlData;
  business: {
    monthly_rent: number;
    monthly_fixed_overhead: number;
    monthly_payroll_base: number;
    owner_monthly_salary: number;
  };
  kpis: {
    gross_sales_local: number;
    net_sales_local?: number;
    vat_vault_local: number;
    prime_cost_pct: number;
    hidden_labor_iceberg_local: number;
    paper_profit_local?: number;
    actual_cash_profit_local?: number;
    total_bleeding_local: number;
  };
}

function fmt(n: number, currency: string) {
  return `${Math.round(n).toLocaleString("en-US")} ${currency}`;
}

export function ProfitWaterfallCard({
  currency,
  periodDays,
  isFreshAccount,
  truePnl,
  business,
  kpis,
}: ProfitWaterfallProps) {
  const [simulateRescue, setSimulateRescue] = useState(false);
  const [openTip, setOpenTip] = useState<string | null>(null);
  const [openDetail, setOpenDetail] = useState<string | null>(null);

  if (isFreshAccount) return null;

  // القراءة الحقيقية 100% من السيرفر (مع احتياطي آمن إن لم يصل الحقل بعد)
  const topLine = truePnl ? truePnl.top_line : Number(kpis.gross_sales_local || 0);
  const vatAmount = truePnl ? truePnl.vat_vault : Number(kpis.vat_vault_local || 0);
  const netRevenue = truePnl ? truePnl.net_revenue : Math.max(0, topLine - vatAmount);
  const recoverable = truePnl
    ? truePnl.after_rescue.recoverable_local
    : Math.round(Number(kpis.total_bleeding_local || 0) * 0.7);

  const cogsSaved = simulateRescue ? Math.round(recoverable * 0.65) : 0;
  const opexSaved = simulateRescue ? Math.round(recoverable * 0.35) : 0;

  const baseCogs = truePnl ? truePnl.cogs.total : Math.max(0, netRevenue * 0.45);
  const baseOpex = truePnl
    ? truePnl.opex.total
    : (business.monthly_rent + business.monthly_fixed_overhead + business.monthly_payroll_base + kpis.hidden_labor_iceberg_local) *
      (Math.max(1, periodDays) / 30);

  const cogs = Math.max(0, baseCogs - cogsSaved);
  const grossProfit = truePnl ? truePnl.gross_profit + cogsSaved : netRevenue - cogs;
  const opex = Math.max(0, baseOpex - opexSaved);
  const ebitda = truePnl ? truePnl.ebitda + cogsSaved + opexSaved : grossProfit - opex;
  const netProfit = truePnl
    ? simulateRescue
      ? truePnl.after_rescue.projected_net_profit
      : truePnl.net_profit
    : ebitda - business.owner_monthly_salary * (Math.max(1, periodDays) / 30);

  const base = Math.max(topLine, 1);
  const grossPct = netRevenue > 0 ? Math.round((grossProfit / netRevenue) * 100) : 0;
  const ebitdaPct = netRevenue > 0 ? Math.round((ebitda / netRevenue) * 100) : 0;
  const netPct = netRevenue > 0 ? Math.round((netProfit / netRevenue) * 100) : 0;

  const stages = [
    {
      code: "top",
      title: "1. إجمالي المبيعات (Top Line)",
      tip: "كل الفلوس التي دخلت الكاشير والبطاقة وتطبيقات التوصيل قبل خصم الضريبة أو أي مصروف.",
      subtitle: vatAmount > 0 ? `تشمل أمانة ضريبة ${fmt(vatAmount, currency)} ← صافي الإيراد ${fmt(netRevenue, currency)}` : "إجمالي الإيرادات الداخلة للمشروع",
      amount: topLine,
      pctOfTop: 100,
      marginBadge: "100%",
      toolHint: "مدعوم بإغلاق Z-Report + واتساب الصوتي",
      barColor: "from-sky-500 to-cyan-400",
      textColor: "text-sky-300",
      status: "نقطة البداية",
      breakdown: truePnl
        ? [
            { label: "إجمالي المبيعات قبل الضريبة", val: truePnl.top_line },
            { label: "أمانة الضريبة المعزولة (VAT/KDV)", val: -truePnl.vat_vault },
            { label: "صافي الإيراد الخاضع للتحليل", val: truePnl.net_revenue },
          ]
        : [],
    },
    {
      code: "gross",
      title: "2. مجمل الربح (Gross Profit)",
      tip: "ربحك المباشر بعد خصم تكلفة البضاعة المشتراة وعمولات وتغليف تطبيقات التوصيل — قبل الإيجار والرواتب.",
      subtitle: `بعد خصم التكلفة المباشرة COGS (${fmt(cogs, currency)})`,
      amount: grossProfit,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, grossProfit) / base) * 100))),
      marginBadge: `${grossPct}%`,
      toolHint: "تحميه: قارئ الفواتير + مواجهة المورد + تدقيق التوصيل",
      barColor: grossPct >= 55 ? "from-emerald-500 to-teal-400" : "from-amber-500 to-orange-400",
      textColor: grossPct >= 55 ? "text-emerald-300" : "text-amber-300",
      status: grossPct >= 55 ? "هامش صحي" : "ضغط مشتريات وتوصيل",
      breakdown: truePnl
        ? [
            { label: "فواتير الموردين والمواد الخام", val: -truePnl.cogs.supplier_purchases },
            { label: "عمولات تطبيقات التوصيل", val: -truePnl.cogs.delivery_commissions },
            { label: "تكلفة التغليف والعبوات", val: -truePnl.cogs.delivery_packaging },
          ]
        : [],
    },
    {
      code: "ebitda",
      title: "3. الربح التشغيلي (EBITDA)",
      tip: "ما يتبقى من مشروعك بعد سداد الإيجار، الرواتب، أعباء العمالة المخفية، والكهرباء والغاز — قبل سحوباتك الشخصية.",
      subtitle: `بعد المصاريف التشغيلية الثابتة والعمالة (${fmt(opex, currency)})`,
      amount: ebitda,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, ebitda) / base) * 100))),
      marginBadge: `${ebitdaPct}%`,
      toolHint: "تحميه: رادار القتلة الـ 11 (جبل جليد العمالة + الإيجار)",
      barColor: ebitda >= 0 ? "from-indigo-500 to-violet-400" : "from-rose-600 to-rose-400",
      textColor: ebitda >= 0 ? "text-indigo-300" : "text-rose-300",
      status: ebitdaPct >= 18 ? "تشغيل قوي" : ebitda >= 0 ? "ضغط مصاريف ثابتة" : "نزيف تشغيلي",
      breakdown: truePnl
        ? [
            { label: "الإيجار (متناسب مع الفترة)", val: -truePnl.opex.rent },
            { label: "الرواتب الأساسية", val: -truePnl.opex.base_payroll },
            { label: "جبل جليد العمالة المخفي (تأمينات/إقامة)", val: -truePnl.opex.hidden_labor_iceberg },
            { label: "فواتير ثابتة ومصاريف تشغيلية", val: -(truePnl.opex.fixed_overhead + truePnl.opex.recorded_opex) },
          ]
        : [],
    },
    {
      code: "net",
      title: "4. صافي الربح النهائي (Net Profit)",
      tip: "الرقم الحقيقي النهائي الذي يبقى للمشروع بعد راتبك المعتمد وأي سحوبات شخصية إضافية من الدرج.",
      subtitle: truePnl
        ? `بعد راتب وسحوبات المالك (${fmt(truePnl.owner.total_deducted, currency)})`
        : "الربح الحقيقي القابل للتوزيع بعد الالتزامات والسحوبات",
      amount: netProfit,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, netProfit) / base) * 100))),
      marginBadge: `${netPct}%`,
      toolHint: "تحميه: الصناديق الـ 4 + محاكي القرارات «اسأل قبل ما تغلط»",
      barColor: netProfit >= 0 ? "from-emerald-400 to-amber-300" : "from-rose-600 to-red-500",
      textColor: netProfit >= 0 ? "text-emerald-300" : "text-rose-300",
      status: netPct >= 12 ? "مشروع رابح ومحصّن" : netProfit >= 0 ? "ربح ضعيف" : "عجز صافي",
      breakdown: truePnl
        ? [
            { label: "راتب المالك المخطط للفترة", val: -truePnl.owner.planned_salary },
            { label: "سحوبات شخصية زائدة عن الراتب", val: -truePnl.owner.excess_drawings },
          ]
        : [],
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-5 sm:p-6 space-y-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" />
            قائمة الأرباح والخسائر الحقيقية 100% ({truePnl ? truePnl.period_days : periodDays} يوماً)
          </span>
          <h2 className="mt-1.5 text-base sm:text-xl font-extrabold text-white">
            رحلة أرباحك: من المبيعات (Top Line) إلى الصافي (Net Profit)
          </h2>
          <p className="text-xs text-slate-400">
            اضغط علامة (؟) لشرح أي مصطلح، أو اضغط «التفاصيل» لكشف الأرقام المحسوبة من فواتيرك الفعلية
          </p>
        </div>

        {recoverable > 0 && (
          <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setSimulateRescue(false)}
              className={`rounded-lg px-3 py-1.5 transition ${!simulateRescue ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"}`}
            >
              الوضع الحالي
            </button>
            <button
              type="button"
              onClick={() => setSimulateRescue(true)}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                simulateRescue ? "bg-emerald-500 text-slate-950" : "text-emerald-300 hover:bg-emerald-500/10"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              بعد إنقاذ ميزان (+{fmt(recoverable, currency)})
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {stages.map((st, idx) => (
          <div
            key={st.code}
            className={`rounded-2xl border p-4 transition-all duration-500 ${
              idx === 3 && simulateRescue
                ? "border-emerald-500/60 bg-emerald-500/10 shadow-lg shadow-emerald-500/10"
                : "border-slate-800/90 bg-slate-900/70"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-extrabold text-white">{st.title}</span>
                <button
                  type="button"
                  onClick={() => setOpenTip(openTip === st.code ? null : st.code)}
                  title="ما معنى هذا المصطلح؟"
                  className="rounded-full p-0.5 text-slate-400 hover:text-emerald-400"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
                <span className="rounded-full bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                  {st.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm sm:text-lg font-extrabold ${st.textColor}`}>{fmt(st.amount, currency)}</span>
                <span className="rounded-lg bg-slate-950 px-2 py-0.5 text-[11px] font-extrabold text-slate-200">{st.marginBadge}</span>
              </div>
            </div>

            {openTip === st.code && (
              <p className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11.5px] leading-relaxed text-emerald-100">
                💡 {st.tip}
              </p>
            )}

            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800/80">
              <div style={{ width: `${st.pctOfTop}%` }} className={`h-full rounded-full bg-gradient-to-l ${st.barColor} transition-all duration-700`} />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">{st.subtitle}</span>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1 font-bold text-emerald-400/90">
                  <ArrowDownLeft className="h-3 w-3" />
                  {st.toolHint}
                </span>
                {st.breakdown.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpenDetail(openDetail === st.code ? null : st.code)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10.5px] font-bold text-slate-200 hover:border-emerald-500"
                  >
                    التفاصيل
                    <ChevronDown className={`h-3 w-3 transition ${openDetail === st.code ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>
            </div>

            {openDetail === st.code && st.breakdown.length > 0 && (
              <div className="mt-3 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px]">
                {st.breakdown.map((b, bi) => (
                  <div key={bi} className="flex items-center justify-between">
                    <span className="text-slate-400">{b.label}</span>
                    <span className={`font-bold ${b.val < 0 ? "text-rose-300" : "text-emerald-300"}`}>
                      {b.val < 0 ? `− ${fmt(Math.abs(b.val), currency)}` : fmt(b.val, currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}