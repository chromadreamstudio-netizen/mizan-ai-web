"use client";

import { AlertTriangle, CheckCircle2, FileCheck2, ShieldAlert, TrendingUp } from "lucide-react";

interface ParsedItem {
  item_name_original?: string;
  item_name_ar?: string;
  quantity?: number;
  unit?: string;
  unit_price_local?: number;
  total_local?: number;
}

interface PriceHike {
  item_name_ar?: string;
  old_price?: number;
  new_price?: number;
  pct_increase?: number;
  extra_cost_local?: number;
}

interface ParsedPayload {
  supplier_name?: string;
  invoice_date?: string;
  original_language?: string;
  currency_code?: string;
  translated_summary_ar?: string;
  subtotal_local?: number;
  vat_amount_local?: number;
  total_local?: number;
  ai_confidence?: number;
  verification_status?: string;
  confirm_reasons?: string[];
  items?: ParsedItem[];
}

interface Props {
  result: Record<string, unknown>;
}

export function InvoiceResultCard({ result }: Props) {
  const parsed = (result.parsed || {}) as ParsedPayload;
  const hikes = (Array.isArray(result.price_hikes_detected)
    ? result.price_hikes_detected
    : []) as PriceHike[];
  const totalUsd = Number(result.total_usd || 0);
  const currency = parsed.currency_code || "TRY";
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  const reasons = Array.isArray(parsed.confirm_reasons) ? parsed.confirm_reasons : [];
  const isVerified = parsed.verification_status === "verified";

  return (
    <div className="space-y-4">
      {/* الترويسة */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-emerald-400" />
          <div>
            <p className="text-sm font-extrabold text-white">
              {parsed.supplier_name || "مورد غير محدد"}
            </p>
            <p className="text-[11px] text-slate-400">
              التاريخ: {parsed.invoice_date || "—"} • اللغة الأصلية:{" "}
              <span className="uppercase text-emerald-400">{parsed.original_language || "tr"}</span>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
            isVerified
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
          }`}
        >
          {isVerified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
          {isVerified ? `معتمدة (${parsed.ai_confidence ?? 0}%)` : `تحتاج مراجعة (${parsed.ai_confidence ?? 0}%)`}
        </span>
      </div>

      {/* الملخص المترجم للعربية */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs leading-relaxed text-slate-200">
        <span className="font-bold text-emerald-400">الملخص المترجم: </span>
        {parsed.translated_summary_ar || "تم حفظ الفاتورة بنجاح."}
      </div>

      {/* أرقام الفاتورة الأساسية */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <p className="text-[11px] text-slate-400">قبل الضريبة</p>
          <p className="mt-1 text-sm font-extrabold text-white">
            {Number(parsed.subtotal_local || 0).toLocaleString("en-US")} {currency}
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="text-[11px] text-amber-200">الضريبة (KDV/VAT)</p>
          <p className="mt-1 text-sm font-extrabold text-amber-300">
            {Number(parsed.vat_amount_local || 0).toLocaleString("en-US")} {currency}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
          <p className="text-[11px] text-emerald-200">الإجمالي النهائي</p>
          <p className="mt-1 text-sm font-extrabold text-emerald-300">
            {Number(parsed.total_local || 0).toLocaleString("en-US")} {currency}
          </p>
          <p className="text-[10px] text-slate-300">≈ ${totalUsd.toLocaleString("en-US")}</p>
        </div>
      </div>

      {/* تنبيهات المراجعة المحاسبية إن وجدت */}
      {reasons.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1">
          <p className="flex items-center gap-1.5 font-extrabold text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            ملاحظة بوابة التدقيق الحتمي:
          </p>
          {reasons.map((r, i) => (
            <p key={i}>• {r}</p>
          ))}
        </div>
      )}

      {/* رادار ارتفاع أسعار الموردين */}
      {hikes.length > 0 && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs space-y-1.5">
          <p className="flex items-center gap-1.5 font-extrabold text-rose-300">
            <TrendingUp className="h-4 w-4" />
            تنبيه فوري: المورد رفع أسعاره عليك!
          </p>
          {hikes.map((h, i) => (
            <p key={i} className="text-rose-100">
              • <strong>{h.item_name_ar}</strong>: ارتفع +{h.pct_increase}% (من {h.old_price} إلى{" "}
              {h.new_price} {currency}) — تكلفة إضافية: {h.extra_cost_local} {currency}
            </p>
          ))}
        </div>
      )}

      {/* جدول الأصناف المترجمة */}
      {items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-3 py-2">الصنف (مترجم)</th>
                <th className="px-3 py-2">الكمية</th>
                <th className="px-3 py-2">سعر الوحدة</th>
                <th className="px-3 py-2">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {items.map((it, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-2">
                    <div className="font-bold text-white">{it.item_name_ar}</div>
                    {it.item_name_original && it.item_name_original !== it.item_name_ar && (
                      <div className="text-[10px] text-slate-500">{it.item_name_original}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {it.quantity} {it.unit}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {Number(it.unit_price_local || 0).toLocaleString("en-US")}
                  </td>
                  <td className="px-3 py-2 font-bold text-emerald-300">
                    {Number(it.total_local || 0).toLocaleString("en-US")} {currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}