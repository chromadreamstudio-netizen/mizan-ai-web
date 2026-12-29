"use client";

import { useState } from "react";
import { ArrowDownLeft, Sparkles, TrendingUp } from "lucide-react";

export interface ProfitWaterfallProps {
  currency: string;
  periodDays: number;
  isFreshAccount: boolean;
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
  business,
  kpis,
}: ProfitWaterfallProps) {
  const [simulateRescue, setSimulateRescue] = useState(false);

  const periodFactor = Math.max(1, periodDays || 30) / 30;
  const topLine = Math.max(0, Number(kpis.gross_sales_local || 0));
  const vatAmount = Math.max(0, Number(kpis.vat_vault_local || 0));
  const netSales =
    kpis.net_sales_local && kpis.net_sales_local > 0
      ? Number(kpis.net_sales_local)
      : Math.max(0, topLine - vatAmount);

  const loadedLabor = (Number(business.monthly_payroll_base || 0) + Number(kpis.hidden_labor_iceberg_local || 0)) * periodFactor;
  const fixedOpex = (Number(business.monthly_rent || 0) + Number(business.monthly_fixed_overhead || 0)) * periodFactor;
  const ownerSalary = Number(business.owner_monthly_salary || 0) * periodFactor;

  const primeCostTotal = netSales * (Number(kpis.prime_cost_pct || 0) / 100);
  const cogsRaw = Math.max(0, Math.min(netSales, primeCostTotal - loadedLabor));

  const recoverable = Math.round(Math.max(0, Number(kpis.total_bleeding_local || 0)) * 0.7);
  const cogsSaved = simulateRescue ? Math.round(recoverable * 0.65) : 0;
  const opexSaved = simulateRescue ? Math.round(recoverable * 0.35) : 0;

  const cogs = Math.max(0, cogsRaw - cogsSaved);
  const grossProfit = netSales - cogs;
  const opex = Math.max(0, loadedLabor + fixedOpex - opexSaved);
  const ebitda = grossProfit - opex;

  const baseNetProfit =
    typeof kpis.actual_cash_profit_local === "number"
      ? kpis.actual_cash_profit_local
      : ebitda - ownerSalary;
  const netProfit = simulateRescue ? baseNetProfit + recoverable : baseNetProfit;

  const base = Math.max(topLine, 1);
  const grossPct = netSales > 0 ? Math.round((grossProfit / netSales) * 100) : 0;
  const ebitdaPct = netSales > 0 ? Math.round((ebitda / netSales) * 100) : 0;
  const netPct = netSales > 0 ? Math.round((netProfit / netSales) * 100) : 0;

  const stages = [
    {
      code: "Top Line",
      title: "1. إجمالي المبيعات (Top Line)",
      subtitle: vatAmount > 0 ? `تشمل أمانة ضريبة ${fmt(vatAmount, currency)} تُفصل تلقائياً` : "إجمالي الإيرادات الداخلة للمشروع",
      amount: topLine,
      pctOfTop: 100,
      marginBadge: "100%",
      toolHint: "مدعوم بإغلاق Z-Report + واتساب الصوتي",
      barColor: "from-sky-500 to-cyan-400",
      textColor: "text-sky-300",
      status: "محطة البداية",
    },
    {
      code: "Gross Profit",
      title: "2. مجمل الربح (Gross Profit)",
      subtitle: `بعد خصم الضريبة والمواد الخام COGS (${fmt(cogs, currency)})`,
      amount: grossProfit,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, grossProfit) / base) * 100))),
      marginBadge: `${grossPct}%`,
      toolHint: "تحميه: قارئ الفواتير + مواجهة المورد + تدقيق التوصيل",
      barColor: grossPct >= 55 ? "from-emerald-500 to-teal-400" : "from-amber-500 to-orange-400",
      textColor: grossPct >= 55 ? "text-emerald-300" : "text-amber-300",
      status: grossPct >= 55 ? "هامش صحي" : "يحتاج ضبط مشتريات",
    },
    {
      code: "EBITDA",
      title: "3. الربح التشغيلي (EBITDA)",
      subtitle: `بعد الإيجار والرواتب المحملة والمصاريف التشغيلية (${fmt(opex, currency)})`,
      amount: ebitda,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, ebitda) / base) * 100))),
      marginBadge: `${ebitdaPct}%`,
      toolHint: "تحميه: رادار القتلة الـ 11 (جبل جليد العمالة + الإيجار)",
      barColor: ebitda >= 0 ? "from-indigo-500 to-violet-400" : "from-rose-600 to-rose-400",
      textColor: ebitda >= 0 ? "text-indigo-300" : "text-rose-300",
      status: ebitdaPct >= 18 ? "تشغيل قوي" : ebitda >= 0 ? "ضغط مصاريف ثابتة" : "نزيف تشغيلي",
    },
    {
      code: "Net Profit",
      title: "4. صافي الربح النهائي (Net Profit)",
      subtitle: "الربح الحقيقي القابل للتوزيع بعد راتب المالك والالتزامات والسحوبات",
      amount: netProfit,
      pctOfTop: Math.max(4, Math.min(100, Math.round((Math.max(0, netProfit) / base) * 100))),
      marginBadge: `${netPct}%`,
      toolHint: "تحميه: الصناديق الـ 4 + محاكي القرارات «اسأل قبل ما تغلط»",
      barColor: netProfit >= 0 ? "from-emerald-400 to-amber-300" : "from-rose-600 to-red-500",
      textColor: netProfit >= 0 ? "text-emerald-300" : "text-rose-300",
      status: netPct >= 12 ? "مشروع رابح ومحصّن" : netProfit >= 0 ? "ربح ضعيف" : "عجز صافي",
    },
  ];

  if (isFreshAccount) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-5 sm:p-6 space-y-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" />
            قائمة الأرباح والخسائر التفاعلية (P&amp;L Waterfall)
          </span>
          <h2 className="mt-1.5 text-base sm:text-xl font-extrabold text-white">
            رحلة أرباحك: من المبيعات (Top Line) إلى الصافي (Net Profit)
          </h2>
          <p className="text-xs text-slate-400">
            توضح بصرياً أين تذهب كل عملة وكيف ترفع أدوات ميزان صافي ربحك النهائي خلال {periodDays} يوماً
          </p>
        </div>

        {recoverable > 0 && (
          <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setSimulateRescue(false)}
              className={`rounded-lg px-3 py-1.5 transition ${
                !simulateRescue ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }`}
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

      {/* شلال الأرباح البصري المتدرج */}
      <div className="space-y-3.5">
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
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-white">{st.title}</span>
                <span className="rounded-full bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                  {st.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm sm:text-lg font-extrabold ${st.textColor}`}>
                  {fmt(st.amount, currency)}
                </span>
                <span className="rounded-lg bg-slate-950 px-2 py-0.5 text-[11px] font-extrabold text-slate-200">
                  {st.marginBadge}
                </span>
              </div>
            </div>

            {/* شريط الشلال المتحرك */}
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800/80">
              <div
                style={{ width: `${st.pctOfTop}%` }}
                className={`h-full rounded-full bg-gradient-to-l ${st.barColor} transition-all duration-700`}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">{st.subtitle}</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-400/90">
                <ArrowDownLeft className="h-3 w-3" />
                {st.toolHint}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}