"use client";

import { ArrowLeft, CheckCircle2, Flame, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";

export interface RescueStep {
  priority: number;
  code: string;
  action_type?: "recover" | "protect";
  severity: string;
  title_ar: string;
  why_ar: string;
  impact_local: number;
  recoverable_local: number;
  recoverable_usd: number;
  badge_ar?: string;
  cta_tab: string;
  cta_label_ar: string;
}

export interface HealthScoreData {
  status: "fresh" | "healthy" | "attention" | "critical";
  score: number | null;
  color: "slate" | "emerald" | "amber" | "rose";
  grade_ar: string;
  top_action_ar: string;
  top_action_tab: string;
  pillars: Array<{ key: string; label_ar: string; score: number; max: number }>;
}

export function ExecutivePulseHero({
  businessName,
  currency,
  health,
  rescuePlan,
  completenessNote,
  onNavigateTab,
}: {
  businessName: string;
  currency: string;
  health?: HealthScoreData;
  rescuePlan?: RescueStep[];
  completenessNote?: string;
  onNavigateTab: (tab: "pulse" | "radar" | "simulator" | "scanner" | "settings") => void;
}) {
  if (!health || health.status === "fresh" || health.score === null) return null;

  const score = Math.max(0, Math.min(100, health.score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const palette =
    health.color === "emerald"
      ? { stroke: "#10b981", badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40", ringText: "text-emerald-300" }
      : health.color === "amber"
        ? { stroke: "#f59e0b", badge: "bg-amber-500/15 text-amber-300 border-amber-500/40", ringText: "text-amber-300" }
        : { stroke: "#f43f5e", badge: "bg-rose-500/15 text-rose-300 border-rose-500/40", ringText: "text-rose-300" };

  const safeTab = (t: string): "pulse" | "radar" | "simulator" | "scanner" | "settings" =>
    t === "radar" || t === "simulator" || t === "scanner" || t === "settings" ? t : "pulse";

  return (
    <div className="space-y-4">
      {completenessNote && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <span className="flex items-center gap-2 font-bold">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
            {completenessNote}
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab("scanner")}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400"
          >
            ارفع فاتورة الآن
          </button>
        </div>
      )}

      {/* بطاقة البوصلة الواحدة: درجة صحة المشروع + قرارك الأهم اليوم */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-l from-slate-900 via-slate-950 to-slate-900 p-5 sm:p-6 shadow-xl">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          {/* المؤشر الدائري + الركائز الخمس */}
          <div className="lg:col-span-5 flex items-center gap-5">
            <div className="relative h-28 w-28 shrink-0">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={radius} stroke="#1e293b" strokeWidth="9" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke={palette.stroke}
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-2xl font-extrabold ${palette.ringText}`}>{score}</span>
                <span className="text-[10px] font-bold text-slate-400">من 100</span>
              </div>
            </div>

            <div className="min-w-0 space-y-2 flex-1">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${palette.badge}`}>
                {health.color === "emerald" ? <ShieldCheck className="h-3.5 w-3.5" /> : <Flame className="h-3.5 w-3.5" />}
                {health.grade_ar}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-white truncate">
                درجة صحة {businessName}
              </h2>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
                {health.pillars.map((p) => {
                  const pct = Math.round((p.score / Math.max(1, p.max)) * 100);
                  return (
                    <div key={p.key} className="space-y-0.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-400">{p.label_ar}</span>
                        <span className="font-bold text-slate-200">{p.score}/{p.max}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${pct >= 70 ? "bg-emerald-400" : pct >= 40 ? "bg-amber-400" : "bg-rose-400"}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* قرارك الأهم اليوم */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-400">
                <Sparkles className="h-4 w-4" />
                قرارك الأهم اليوم (بلا تشتيت)
              </span>
              <span className="text-[11px] text-slate-400">تحديث لحظي من أرقامك</span>
            </div>
            <p className="text-sm sm:text-base font-extrabold leading-relaxed text-white">
              {health.top_action_ar}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab(safeTab(health.top_action_tab))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition"
              >
                نفّذ الإجراء الآن
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("radar")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-slate-500"
              >
                عرض كامل رادار القتلة الـ 11
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* خطة الإنقاذ المركزة من 3 خطوات فقط */}
      {rescuePlan && rescuePlan.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              خطة الإنقاذ الفورية (أهم 3 خطوات لرفع صافي ربحك)
            </h3>
            <span className="hidden sm:inline text-[11px] text-slate-400">مرتّبة من الأعلى أثراً للأصغر</span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {rescuePlan.map((step) => {
              const badge =
                step.badge_ar ||
                (step.recoverable_local > 0
                  ? `قابل للاسترداد: ${Math.round(step.recoverable_local).toLocaleString("en-US")} ${currency}`
                  : `الأثر: ${Math.round(step.impact_local).toLocaleString("en-US")} ${currency}`);
              return (
                <div
                  key={`${step.code}-${step.priority}`}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-extrabold text-emerald-300">
                        {step.priority}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[10.5px] font-extrabold ${
                          step.action_type === "protect"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-white">{step.title_ar}</p>
                    <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-2">{step.why_ar}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(safeTab(step.cta_tab))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 text-[11px] font-extrabold text-slate-100 hover:border-emerald-500 hover:text-emerald-300 transition"
                  >
                    {step.cta_label_ar} ←
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}