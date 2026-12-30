"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, Calculator, CheckCircle2, FileText,
  MessageSquare, ShieldCheck, Trash2, Upload,
} from "lucide-react";
import { InvoiceResultCard } from "./InvoiceResultCard";
import { PriceHikeCards } from "./PriceHikeCards";
import { TruePnlData } from "./ProfitWaterfallCard";
import { HealthScoreData, RescueStep } from "./ExecutivePulseHero";
import { CostSlice, TrendPoint } from "./ExecutiveCharts";
import {
  CashFlowData,
  Forecast30dData,
  PeriodComparisonData,
  PeriodMeta,
} from "./CfoStatementsCard";
import { SpreadsheetImportCard } from "./SpreadsheetImportCard";

export type TabKey = "pulse" | "radar" | "simulator" | "scanner" | "settings";

export interface OverviewData {
  business: {
    id: string; name: string; country_code: string; base_currency: string;
    dual_usd_tracking: boolean; vat_rate: number; monthly_rent: number;
    monthly_fixed_overhead: number; monthly_payroll_base: number;
    owner_monthly_salary: number; current_cash_reserve: number;
    whatsapp_owner_phone: string | null; is_demo: boolean;
  };
  usd_rate: number;
  period?: "7d" | "30d" | "90d" | "365d";
  daily_envelopes: {
    actual_cash_in: number; gross_sales: number;
    envelopes: {
      trust_vault: {
        label_ar: string; amount: number;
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
      gross_sales_local: number; gross_sales_usd: number; net_sales_local?: number;
      vat_vault_local: number; paper_profit_local?: number; actual_cash_profit_local?: number;
      daily_break_even_local: number; avg_daily_sales_local: number;
      prime_cost_pct: number; rent_ratio_pct: number; hidden_labor_iceberg_local: number;
      cash_runway_days: number; total_bleeding_local: number; total_bleeding_usd: number;
    };
    alerts: Array<{
      killer_code: string; severity: "info" | "warning" | "critical";
      title_ar: string; message_ar: string; impact_local: number; impact_usd: number;
    }>;
  };
  analytics?: {
    has_activity: boolean;
    period_meta?: PeriodMeta;
    data_completeness: {
      has_sales: boolean; has_invoices: boolean;
      sales_days_count: number; invoices_count: number; note_ar: string;
    };
    true_pnl: TruePnlData;
    period_comparison?: PeriodComparisonData;
    cash_flow_statement?: CashFlowData;
    forecast_30d?: Forecast30dData;
    health_score: HealthScoreData;
    rescue_plan: RescueStep[];
    daily_trend_30d: TrendPoint[];
    cost_breakdown: CostSlice[];
  };
  price_hike_alerts: Array<{
    id: string; title_ar: string; message_ar: string; impact_local: number; impact_usd: number;
  }>;
  recent_invoices: Array<{
    id: string; supplier_name_raw: string; invoice_date: string; original_language: string;
    translated_summary_ar: string; vat_amount_local: number; total_local: number;
    total_usd: number; ai_confidence: number; verification_status: string;
  }>;
}

export function fmtMoney(n: number | undefined | null, currency: string) {
  return `${Math.round(Number(n || 0)).toLocaleString("en-US")} ${currency}`;
}

export function RadarTab({
  data, currency, isDemo, bizId, getFreshToken, onRefresh,
}: {
  data: OverviewData; currency: string; isDemo: boolean; bizId: string;
  getFreshToken: () => Promise<string>; onRefresh: () => Promise<void>;
}) {
  const [deletingId, setDeletingId] = useState("");

  async function handleDeleteInvoice(invoiceId: string) {
    if (isDemo || !confirm("هل أنت متأكد من حذف هذه الفاتورة نهائياً؟")) return;
    setDeletingId(invoiceId);
    try {
      const token = await getFreshToken();
      const url = `/api/mizan/delete-invoice?biz=${encodeURIComponent(bizId)}&id=${encodeURIComponent(invoiceId)}`;
      const res = await fetch(url, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) await onRefresh();
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className="space-y-6">
      <PriceHikeCards
        alerts={data.price_hike_alerts}
        businessName={data.business.name}
        countryCode={data.business.country_code}
        currency={currency}
      />

      <div className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-white">رادار القتلة الماليين (مرتبة حسب الأثر)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.diagnostic.alerts.map((alert, i) => {
            const cardStyle = alert.severity === "critical"
              ? "border-rose-500/40 bg-rose-500/10"
              : alert.severity === "warning"
                ? "border-amber-500/35 bg-amber-500/10"
                : "border-sky-500/30 bg-sky-500/10";
            const iconColor = alert.severity === "critical"
              ? "text-rose-400"
              : alert.severity === "warning"
                ? "text-amber-400"
                : "text-sky-400";
            return (
              <div key={`${alert.killer_code}-${i}`} className={`rounded-2xl border p-4 ${cardStyle}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`h-5 w-5 shrink-0 ${iconColor}`} />
                    <h3 className="text-sm font-extrabold text-white">{alert.title_ar}</h3>
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                    {fmtMoney(alert.impact_local, currency)}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">{alert.message_ar}</p>
              </div>
            );
          })}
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
                <th className="py-2 px-2">الملخص</th>
                <th className="py-2 px-2">الضريبة</th>
                <th className="py-2 px-2">الإجمالي</th>
                <th className="py-2 px-2">الدقة</th>
                {!isDemo && <th className="py-2 px-2">حذف</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.recent_invoices.map((inv) => {
                const badgeCls = inv.verification_status === "verified"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300";
                return (
                  <tr key={inv.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-2 text-slate-300 whitespace-nowrap">{inv.invoice_date}</td>
                    <td className="py-2.5 px-2 font-bold text-white">{inv.supplier_name_raw}</td>
                    <td className="py-2.5 px-2 text-slate-300">{inv.translated_summary_ar}</td>
                    <td className="py-2.5 px-2 text-amber-300 whitespace-nowrap">{fmtMoney(inv.vat_amount_local, currency)}</td>
                    <td className="py-2.5 px-2 font-extrabold text-white whitespace-nowrap">{fmtMoney(inv.total_local, currency)}</td>
                    <td className="py-2.5 px-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeCls}`}>
                        <ShieldCheck className="h-3 w-3" />
                        {inv.ai_confidence}%
                      </span>
                    </td>
                    {!isDemo && (
                      <td className="py-2.5 px-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteInvoice(inv.id)}
                          disabled={deletingId === inv.id}
                          title="حذف فاتورة خاطئة"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SimulatorTab({ currency }: { currency: string }) {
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

  async function handleRunSimulation() {
    setSimLoading(true);
    setSimResult(null);
    const params = simType === "discount"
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
      setSimResult(res.ok ? json : { verdict: "red", headline_ar: "تعذر تشغيل المحاكي", details_ar: json.error || "حاول مجدداً" });
    } finally {
      setSimLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-7 space-y-5">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-white">محاكي القرارات «اسأل قبل ما تغلط»</h2>
          <p className="text-xs text-slate-400">اختبر أي خصم أو صفقة جملة قبل أن تخسر كاشك</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setSimType("discount")} className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${simType === "discount" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950 text-slate-300"}`}>
            1. فخ الخصم للزبائن
          </button>
          <button type="button" onClick={() => setSimType("bulk_purchase")} className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${simType === "bulk_purchase" ? "bg-emerald-500 text-slate-950" : "border border-slate-700 bg-slate-950 text-slate-300"}`}>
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
        <button type="button" onClick={handleRunSimulation} disabled={simLoading} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400">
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
  );
}

export function ScannerTab({
  bizId, currency, isDemo, getFreshToken, onRefresh,
}: {
  bizId: string; currency: string; isDemo: boolean;
  getFreshToken: () => Promise<string>; onRefresh: () => Promise<void>;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsingInvoice, setParsingInvoice] = useState(false);
  const [parseResult, setParseResult] = useState<Record<string, unknown> | null>(null);
  const [parseError, setParseError] = useState("");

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
      if (!isDemo) {
        const token = await getFreshToken();
        if (token) headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch("/api/mizan/parse-invoice", { method: "POST", headers, body: fd });
      const json = await res.json();
      if (!res.ok) setParseError(json.detail || json.error || "فشل تحليل الفاتورة.");
      else {
        setParseResult(json);
        if (!isDemo) await onRefresh();
      }
    } catch {
      setParseError("حدث خطأ أثناء رفع الفاتورة.");
    } finally {
      setParsingInvoice(false);
    }
  }

  return (
    <div className="space-y-6">
      <SpreadsheetImportCard
        bizId={bizId}
        currency={currency}
        isDemo={isDemo}
        getFreshToken={getFreshToken}
        onRefresh={onRefresh}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleUploadInvoice} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-5 space-y-5">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">صوّر أو اختر فاتورتك من الاستوديو</h2>
            <p className="mt-1 text-xs text-slate-400">
              {isDemo
                ? "وضع المعاينة التجريبي: تُحلَّل الفاتورة فوراً أمامك ولا تُحفظ في قاعدة البيانات لحماية خصوصيتك."
                : "يقرؤها Mizan AI، يترجمها للعربية، يفصل الضريبة، ويكشف ارتفاع أسعار الموردين في 8 ثوانٍ."}
            </p>
          </div>
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950 p-7 text-center cursor-pointer hover:border-emerald-500/60 transition">
            <Upload className="h-9 w-9 text-emerald-400" />
            <span className="mt-3 text-sm font-bold text-white">
              {selectedFile ? selectedFile.name : "اضغط لاختيار صورة من الاستوديو أو التصوير بالكاميرا"}
            </span>
            <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="hidden" />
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
    </div>
  );
}

export function SettingsTab({
  business, currency, isDemo, waCfoUrl, getFreshToken, onRefresh,
}: {
  business: OverviewData["business"]; currency: string; isDemo: boolean;
  waCfoUrl: string; getFreshToken: () => Promise<string>; onRefresh: () => Promise<void>;
}) {
  const [setRent, setSetRent] = useState(String(business.monthly_rent ?? 0));
  const [setPayroll, setSetPayroll] = useState(String(business.monthly_payroll_base ?? 0));
  const [setOverhead, setSetOverhead] = useState(String(business.monthly_fixed_overhead ?? 0));
  const [setOwnerSalary, setSetOwnerSalary] = useState(String(business.owner_monthly_salary ?? 0));
  const [setCashReserve, setSetCashReserve] = useState(String(business.current_cash_reserve ?? 0));
  const [setVatRate, setSetVatRate] = useState(String(business.vat_rate ?? 0));
  const [setWhatsapp, setSetWhatsapp] = useState(String(business.whatsapp_owner_phone ?? ""));
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  useEffect(() => {
    setSetRent(String(business.monthly_rent ?? 0));
    setSetPayroll(String(business.monthly_payroll_base ?? 0));
    setSetOverhead(String(business.monthly_fixed_overhead ?? 0));
    setSetOwnerSalary(String(business.owner_monthly_salary ?? 0));
    setSetCashReserve(String(business.current_cash_reserve ?? 0));
    setSetVatRate(String(business.vat_rate ?? 0));
    setSetWhatsapp(String(business.whatsapp_owner_phone ?? ""));
    setSettingsMsg("");
  }, [business]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (isDemo) {
      setSettingsMsg("ℹ️ إعدادات الحساب التجريبي للقراءة فقط.");
      return;
    }
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const token = await getFreshToken();
      const res = await fetch("/api/mizan/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          business_id: business.id,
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
        setSettingsMsg("✅ تم تحديث ثوابت المنشأة وتطبيع رقم واتساب بنجاح!");
        await onRefresh();
      } else {
        setSettingsMsg(`❌ ${json.detail || json.error || "تعذر التحديث"}`);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <form onSubmit={handleSaveSettings} className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-white">إعدادات {business.name}</h2>
          <p className="text-xs text-slate-400">أي تعديل يعيد حساب درجة الصحة وشلال الأرباح والتنبؤ فوراً</p>
        </div>
        <a href={waCfoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition">
          <MessageSquare className="h-4 w-4" />
          افتح واتساب Mizan CFO
        </a>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
        <label className="space-y-1"><span className="text-slate-300">الإيجار الشهري ({currency})</span><input type="number" value={setRent} onChange={(e) => setSetRent(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1"><span className="text-slate-300">إجمالي الرواتب الأساسية</span><input type="number" value={setPayroll} onChange={(e) => setSetPayroll(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1"><span className="text-slate-300">مصاريف ثابتة شهرية</span><input type="number" value={setOverhead} onChange={(e) => setSetOverhead(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1"><span className="text-slate-300">راتب المالك الشهري</span><input type="number" value={setOwnerSalary} onChange={(e) => setSetOwnerSalary(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1"><span className="text-slate-300">السيولة الاحتياطية الحالية</span><input type="number" value={setCashReserve} onChange={(e) => setSetCashReserve(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1"><span className="text-slate-300">نسبة الضريبة (KDV / VAT %)</span><input type="number" step="0.5" value={setVatRate} onChange={(e) => setSetVatRate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
        <label className="space-y-1 sm:col-span-2"><span className="text-slate-300">رقم واتساب المالك (نضيف رمز الدولة تلقائياً)</span><input value={setWhatsapp} onChange={(e) => setSetWhatsapp(e.target.value)} placeholder="05... أو 905..." dir="ltr" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" /></label>
      </div>
      <button type="submit" disabled={savingSettings} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
        {savingSettings ? "جاري الحفظ..." : "حفظ الإعدادات وتحديث الحسابات"}
      </button>
      {settingsMsg && <p className="rounded-xl bg-slate-950 p-3 text-xs font-bold text-emerald-300">{settingsMsg}</p>}
    </form>
  );
}