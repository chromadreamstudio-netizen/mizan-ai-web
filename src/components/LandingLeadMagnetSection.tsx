"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  FileSpreadsheet,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export function LandingLeadMagnetSection({
  countryNameAr,
  vatRate,
}: {
  countryNameAr: string;
  vatRate: number;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      {/* 1. طُعم الفحص الفوري بدون تسجيل (/xray Lead Magnet) */}
      <div className="rounded-3xl border border-emerald-500/40 bg-gradient-to-l from-emerald-500/15 via-slate-900 to-slate-900 p-6 sm:p-8 shadow-2xl shadow-emerald-500/5">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 space-y-3 text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              اختبار مجاني فوري — بدون تسجيل حساب ولا بطاقة بنكية
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold leading-snug text-white">
              لا تصدّق كلامنا — افحص وجبتك الأكثر مبيعاً أو فاتورة مورد حقيقية{" "}
              <span className="text-emerald-400">مجاناً خلال 30 ثانية</span>
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
              في <strong className="text-white">{countryNameAr}</strong> (ضريبة {vatRate}%)، يخسر كثير من أصحاب المطاعم في كل طلب توصيل دون أن يشعروا. جرّب «أشعة إكس للتوصيل» أو ارفع صورة فاتورة لتُترجم وتُفصل ضريبتها أمامك فوراً دون حفظها.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2.5">
            <Link
              href="/xray"
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
            >
              <span>افحص خسارة التوصيل الآن</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href="/xray"
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-5 py-3 text-xs font-bold text-slate-200 hover:border-emerald-500 hover:text-emerald-300 transition"
            >
              <Camera className="h-4 w-4 text-amber-400" />
              <span>أو جرّب ترجمة وفصل ضريبة فاتورة مجاناً</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. درع الثقة وإغلاق كل حجج التاجر (الخصوصية + الكاش بدون فواتير + استيراد Excel + قوائم CFO) */}
      <div className="grid gap-4 md:grid-cols-3 text-right">
        <div className="rounded-2xl border border-sky-500/35 bg-sky-500/10 p-5 space-y-2">
          <div className="flex items-center gap-2 text-sky-300 font-extrabold text-sm">
            <Lock className="h-4 w-4 shrink-0" />
            درع الخصوصية 100% — لا ربط ضريبي
          </div>
          <p className="text-xs leading-relaxed text-slate-200">
            خزنتك الإدارية السرية مشفّرة ومعزولة تماماً، ولا ترتبط بأي جهة ضريبية. وتعمل حتى مع <strong>مشتريات الكاش اليومية بدون فواتير رسمية</strong> (خضار، لحوم، نثريات) بالصوت أو بضغطة زر.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-sm">
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            ارفع ملف كاشيرك (Excel / CSV) في 10 ثوانٍ
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            لا وقت للإدخال اليدوي؟ لا تغيّر كاشيرك (Foodics أو SambaPOS أو دفترة أو Excel) — ارفع ملف الشهر دفعة واحدة ليملأ شلال الأرباح ويمنع التكرار تلقائياً.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
            <TrendingUp className="h-4 w-4 shrink-0" />
            قوائم CFO دورية + تنبؤ السيولة لـ 30 يوماً
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            قائمة دخل أسبوعية وشهرية وربع سنوية وسنوية + بيان التدفق النقدي الحقيقي + إنذار مبكر قبل عجز السيولة بأسبوعين وتقارير PDF جاهزة للشركاء.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-slate-400">
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          عزل تام لصلاحيات الكاشير (لا يرى أرباحك)
        </span>
        <span>•</span>
        <span>خصم 15% على الباقة الربع سنوية</span>
        <span>•</span>
        <span>14 يوماً تجربة مجانية كاملة بدون بطاقة</span>
      </div>
    </section>
  );
}