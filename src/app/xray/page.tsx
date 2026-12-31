"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { COUNTRY_LIST, getCountryProfile } from "@/config/countries";
import { MenuProfitXray } from "@/components/MenuProfitXray";
import { InvoiceResultCard } from "@/components/InvoiceResultCard";

const DEMO_TR_ID = "11111111-1111-4111-8111-111111111101";
const DEMO_SA_ID = "11111111-1111-4111-8111-111111111102";

export default function PublicXrayLeadMagnetPage() {
  const [countryCode, setCountryCode] = useState("SA");
  const [activeTool, setActiveTool] = useState<"delivery" | "invoice">("delivery");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState<Record<string, unknown> | null>(null);
  const [parseError, setParseError] = useState("");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)mizan_country=([^;]+)/);
    if (match?.[1]) setCountryCode(match[1].toUpperCase());
  }, []);

  const country = getCountryProfile(countryCode);
  const previewBizId = country.code === "TR" ? DEMO_TR_ID : DEMO_SA_ID;

  async function handleTestInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;
    if (selectedFile.size > 8 * 1024 * 1024) {
      setParseError("حجم الصورة يتجاوز 8 ميجابايت؛ اختر صورة أصغر.");
      return;
    }
    setParsing(true);
    setParseError("");
    setParseResult(null);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("business_id", previewBizId);
      const res = await fetch("/api/mizan/parse-invoice", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) setParseError(json.detail || json.error || "تعذر تحليل الفاتورة حالياً.");
      else setParseResult(json);
    } catch {
      setParseError("تعذر الاتصال بالخادم، حاول مجدداً.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="h-9 w-32 overflow-hidden rounded-lg border border-slate-800 bg-[#050b18] shrink-0">
            <img src="/logo.jpg" alt="Mizan AI" className="h-full w-full object-cover object-center scale-125" />
          </Link>
          <div className="flex items-center gap-2">
            <select
              value={country.code}
              onChange={(e) => setCountryCode(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-100"
            >
              {COUNTRY_LIST.map((c) => (
                <option key={c.code} value={c.code} className="bg-slate-900">
                  {c.flag} {c.nameAr} ({c.currencyCode})
                </option>
              ))}
            </select>
            <Link
              href="/start"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              افتح حسابك المجاني
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 space-y-8">
        {/* العنوان الصادم + درع الخصوصية الضريبية */}
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-extrabold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            فحص مجاني فوري — بدون تسجيل حساب ولا بطاقة بنكية
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight text-white">
            اكتشف خلال 30 ثانية: هل تطبيقات التوصيل والفواتير{" "}
            <span className="text-emerald-400">تسرق ربحك الصافي؟</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            جرّب أقوى أداتين في Mizan AI مجاناً الآن على أرقام مطعمك أو محلك الحقيقية في{" "}
            <strong className="text-white">{country.nameAr}</strong> (ضريبة {country.defaultVatRate}%).
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-sky-500/35 bg-sky-500/10 px-4 py-2.5 text-xs font-bold text-sky-200">
            <Lock className="h-4 w-4 text-sky-400 shrink-0" />
            <span>
              درع الخصوصية 100%: لا نرتبط بأي جهة ضريبية، ولا نحفظ صور فواتيرك أو أرقامك في وضع الفحص المجاني.
            </span>
          </div>
        </section>

        {/* محوّل الأداتين المجانيتين */}
        <div className="flex justify-center">
          <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900 p-1.5 text-xs sm:text-sm font-extrabold">
            <button
              type="button"
              onClick={() => setActiveTool("delivery")}
              className={`rounded-xl px-4 sm:px-6 py-2.5 transition ${
                activeTool === "delivery" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              🔬 1. أشعة إكس لتوصيل الوجبة
            </button>
            <button
              type="button"
              onClick={() => setActiveTool("invoice")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 sm:px-6 py-2.5 transition ${
                activeTool === "invoice" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              <Camera className="h-4 w-4" />
              2. ترجم وافصل ضريبة فاتورة مجاناً
            </button>
          </div>
        </div>

        {/* الأداة 1 أو 2 */}
        {activeTool === "delivery" ? (
          <MenuProfitXray
            currency={country.currencyCode}
            vatRate={country.defaultVatRate}
            countryCode={country.code}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleTestInvoice}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-5 space-y-5"
            >
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  ارفع صورة فاتورة مورد حقيقية وشاهد السحر في 8 ثوانٍ
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  يقرؤها الذكاء الاصطناعي (عربية، تركية، أو إنجليزية)، يترجم الأصناف، ويفصل الضريبة أمامك دون حفظها.
                </p>
              </div>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950 p-8 text-center cursor-pointer hover:border-emerald-500/60 transition">
                <Upload className="h-9 w-9 text-emerald-400" />
                <span className="mt-3 text-sm font-bold text-white">
                  {selectedFile ? selectedFile.name : "اختر صورة فاتورة من جهازك أو الكاميرا"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                disabled={!selectedFile || parsing}
                className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                {parsing ? "جاري القراءة والترجمة وفصل الضريبة..." : "افحص الفاتورة مجاناً الآن"}
              </button>
              {parseError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  ❌ {parseError}
                </div>
              )}
            </form>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-7">
              {!parseResult ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center text-slate-400 space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-slate-700" />
                  <p className="text-sm font-bold text-slate-300">
                    ستظهر هنا الفاتورة مترجمة ومفصولة الضريبة بالأصناف خلال ثوانٍ
                  </p>
                  <p className="text-xs text-slate-500">مناسبة لفواتير المطاعم والمحلات بالتركية والعربية والإنجليزية</p>
                </div>
              ) : (
                <InvoiceResultCard result={parseResult} />
              )}
            </div>
          </div>
        )}

        {/* دعوة التحويل القوية بعد الصدمة */}
        <section className="rounded-3xl border border-emerald-500/40 bg-gradient-to-l from-emerald-500/15 via-slate-900 to-slate-900 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              تعمل حتى مع مشتريات الكاش بدون فواتير + استيراد Excel من أي كاشير
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              هذه كانت لمحة على صنف أو فاتورة واحدة — تخيّل ماذا سنكشف في مشروعك بالكامل!
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              افتح حسابك المجاني لـ 14 يوماً واحصل على شلال الأرباح الحقيقي، قوائم الـ CFO، رادار التنبؤ لـ 30 يوماً، والمدير الصوتي على واتساب.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
            <Link
              href="/start"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              ابدأ 14 يوماً مجاناً الآن
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-5 py-3.5 text-sm font-bold text-slate-200 hover:border-emerald-500 transition"
            >
              شاهد الديمو الحي
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}