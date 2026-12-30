"use client";

import { useState } from "react";
import { CheckCircle2, Download, FileSpreadsheet, ShieldCheck, Upload } from "lucide-react";

interface ImportSummary {
  imported: number;
  skipped_duplicates: number;
  invalid_rows: number;
  total_local: number;
  currency: string;
  import_type: string;
}

export function SpreadsheetImportCard({
  bizId,
  currency,
  isDemo,
  getFreshToken,
  onRefresh,
}: {
  bizId: string;
  currency: string;
  isDemo: boolean;
  getFreshToken: () => Promise<string>;
  onRefresh: () => Promise<void>;
}) {
  const [importType, setImportType] = useState<"sales" | "expenses">("sales");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportSummary | null>(null);
  const [error, setError] = useState("");

  function handleDownloadTemplate() {
    const csvContent =
      importType === "sales"
        ? "\uFEFFالتاريخ,الكاش,البطاقة,مبيعات التوصيل,عمولة التوصيل\n2026-12-28,12500,8400,6200,1550\n2026-12-29,14100,9200,7100,1775\n"
        : "\uFEFFالتاريخ,النوع,المبلغ,الوصف\n2026-12-28,مشتريات كاش بدون فاتورة,2400,خضار ولحوم يومية\n2026-12-29,سحب شخصي للمالك,1500,مصروف شخصي\n";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = importType === "sales" ? "mizan-sales-template.csv" : "mizan-expenses-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (isDemo) {
      setError("ℹ️ الاستيراد الجماعي معطّل في وضع العرض التجريبي؛ افتح حسابك المجاني لاستيراد ملفات كاشيرك خلال 10 ثوانٍ.");
      return;
    }
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("business_id", bizId);
      fd.append("import_type", importType);
      const token = await getFreshToken();
      const res = await fetch("/api/mizan/import-spreadsheet", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.detail || json.error || "تعذر قراءة الملف؛ تأكد من الأعمدة أو جرّب النموذج الجاهز.");
      } else {
        setResult(json);
        setFile(null);
        await onRefresh();
      }
    } catch {
      setError("حدث خطأ أثناء رفع الملف.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-emerald-500/10 via-slate-900 to-slate-900 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            الجسر العالمي لكل أنظمة الكاشير والمحاسبة (Excel / CSV)
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-white">
            ارفع ملف مبيعات أو مشتريات الشهر دفعة واحدة — بلا إدخال يدوي
          </h3>
          <p className="text-xs text-slate-400">
            متوافق مع تصدير Foodics وSambaPOS ودفترة وقيود وExcel (يمنع التكرار تلقائياً)
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-slate-200 hover:border-emerald-500 hover:text-emerald-300 transition"
        >
          <Download className="h-4 w-4" />
          تحميل نموذج جاهز (CSV)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 items-end">
        <div className="md:col-span-4 space-y-1.5 text-xs">
          <span className="text-slate-300 font-bold">نوع الملف المراد استيراده</span>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => { setImportType("sales"); setResult(null); setError(""); }}
              className={`rounded-lg py-2 font-extrabold transition ${importType === "sales" ? "bg-emerald-500 text-slate-950" : "text-slate-400"}`}
            >
              مبيعات يومية
            </button>
            <button
              type="button"
              onClick={() => { setImportType("expenses"); setResult(null); setError(""); }}
              className={`rounded-lg py-2 font-extrabold transition ${importType === "expenses" ? "bg-amber-500 text-slate-950" : "text-slate-400"}`}
            >
              مشتريات / مصاريف
            </button>
          </div>
        </div>

        <div className="md:col-span-5">
          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-xs font-bold text-slate-200 cursor-pointer hover:border-emerald-500 transition">
            <Upload className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="truncate">{file ? file.name : "اختر ملف Excel (.xlsx) أو CSV"}</span>
            <input
              type="file"
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={!file || uploading}
            className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
          >
            {uploading ? "جاري الاستيراد..." : "استيراد وتحديث الأرباح"}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-bold text-amber-200">
          {error}
        </div>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3.5 text-xs text-emerald-100">
          <span className="flex items-center gap-2 font-extrabold">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            تم استيراد {result.imported} سجل بإجمالي {Math.round(result.total_local).toLocaleString("en-US")} {result.currency || currency}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            تجاهل مكرر: {result.skipped_duplicates} • صفوف غير صالحة: {result.invalid_rows}
          </span>
        </div>
      )}
    </div>
  );
}