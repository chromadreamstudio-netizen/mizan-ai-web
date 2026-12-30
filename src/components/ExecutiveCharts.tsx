"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, PieChart as PieIcon } from "lucide-react";

export interface TrendPoint {
  date: string;
  full_date: string;
  sales: number;
  break_even: number;
  cash: number;
  card: number;
  delivery: number;
  above_be: boolean;
}

export interface CostSlice {
  key: string;
  label_ar: string;
  amount: number;
  pct: number;
  color: string;
}

function TrendTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload?: TrendPoint }>;
  label?: string;
  currency: string;
}) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-right text-xs shadow-2xl space-y-1">
      <p className="font-extrabold text-white">📅 {pt.full_date || label}</p>
      <p className="text-emerald-300 font-bold">
        المبيعات: {Math.round(pt.sales).toLocaleString("en-US")} {currency}
      </p>
      {pt.break_even > 0 && (
        <p className="text-rose-300">
          نقطة التعادل: {Math.round(pt.break_even).toLocaleString("en-US")} {currency}
        </p>
      )}
      <p className={`text-[11px] font-extrabold ${pt.above_be ? "text-emerald-400" : "text-rose-400"}`}>
        {pt.above_be ? "✅ يوم رابح (فوق التعادل)" : "🚨 يوم تحت التعادل"}
      </p>
    </div>
  );
}

function SliceTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload?: CostSlice }>;
  currency: string;
}) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const sl = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-right text-xs shadow-2xl space-y-1">
      <p className="font-extrabold text-white">{sl.label_ar}</p>
      <p className="font-bold text-emerald-300">
        {Math.round(sl.amount).toLocaleString("en-US")} {currency} ({sl.pct}%)
      </p>
    </div>
  );
}

export function ExecutiveCharts({
  currency,
  trend,
  breakdown,
}: {
  currency: string;
  trend?: TrendPoint[];
  breakdown?: CostSlice[];
}) {
  const hasTrend = Array.isArray(trend) && trend.length > 0;
  const hasBreakdown = Array.isArray(breakdown) && breakdown.length > 0;
  if (!hasTrend && !hasBreakdown) return null;

  const breakEvenVal = hasTrend ? trend![0].break_even : 0;
  const winningDays = hasTrend ? trend!.filter((d) => d.above_be).length : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* الرسم 1: المبيعات اليومية مقابل خط نقطة التعادل الأحمر */}
      {hasTrend && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                <BarChart3 className="h-4 w-4 text-emerald-400" />
                المبيعات اليومية مقابل خط نقطة التعادل
              </h3>
              <p className="text-[11px] text-slate-400">
                أي يوم فوق الخط الأحمر المتقطع يعني أنك غطّيت مصاريفك وبدأت تربح
              </p>
            </div>
            <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-extrabold text-emerald-300">
              {winningDays} من {trend!.length} يوم فوق التعادل
            </span>
          </div>

          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mizanSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 10 }}
                  width={48}
                  tickFormatter={(v) => (Number(v) >= 1000 ? `${Math.round(Number(v) / 1000)}k` : String(v))}
                />
                <Tooltip content={<TrendTooltip currency={currency} />} />
                {breakEvenVal > 0 && (
                  <ReferenceLine
                    y={breakEvenVal}
                    stroke="#f43f5e"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#mizanSalesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* الرسم 2: أين تذهب كل 100 وحدة من مبيعاتك؟ */}
      {hasBreakdown && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5 space-y-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
              <PieIcon className="h-4 w-4 text-amber-300" />
              أين تذهب كل 100 {currency} من مبيعاتك؟
            </h3>
            <p className="text-[11px] text-slate-400">توزيع دقيق لتدفق أموالك بين الموردين والتشغيل والربح</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-3">
            <div className="h-48 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="amount"
                    nameKey="label_ar"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {breakdown!.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} stroke="#020617" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<SliceTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 text-xs">
              {breakdown!.map((sl) => (
                <div key={sl.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 truncate text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: sl.color }} />
                    <span className="truncate">{sl.label_ar}</span>
                  </span>
                  <span className="font-extrabold text-white shrink-0">{sl.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}