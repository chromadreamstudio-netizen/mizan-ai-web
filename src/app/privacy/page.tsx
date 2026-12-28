import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="h-9 w-32 overflow-hidden rounded-lg border border-slate-800 bg-[#050b18]">
            <img src="/logo.jpg" alt="Mizan AI" className="h-full w-full object-cover scale-125" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للرئيسية
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="h-6 w-6" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">سياسة الخصوصية وحماية البيانات — Mizan AI</h1>
          </div>
          <p className="text-xs text-slate-400">آخر تحديث: ديسمبر 2026 — تشغّلها Kian Solutions</p>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">1. البيانات التي نجمعها</h2>
            <p className="text-slate-300">
              عند تسجيلك عبر Google أو البريد الإلكتروني، نجمع فقط الاسم، البريد الإلكتروني، وبيانات المنشأة المالية التي تدخلها طوعاً (صور الفواتير، المبيعات اليومية، المصاريف، وأرقام واتساب المصرّح لها).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">2. العزل التام وسرية الأرقام المالية</h2>
            <p className="text-slate-300">
              تُخزّن بيانات كل منشأة بعزل كامل على مستوى قاعدة البيانات (Row-Level Security) ومرتبطة حصراً بحساب مالكها. لا نشارك، ولا نبيع، ولا نكشف أرقامك المالية أو صور فواتيرك لأي طرف ثالث أو لأي عميل آخر.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">3. معالجة الفواتير وواتساب (Mizan CFO)</h2>
            <p className="text-slate-300">
              تُستخدم صور الفواتير المرسلة عبر التطبيق أو واتساب لغرض استخراج البنود والضرائب وكشف تغيّر أسعار الموردين لصالح حسابك فقط، ويتم عزل صلاحيات الموظفين عن تقارير الأرباح تلقائياً.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">4. حق الحذف والتواصل</h2>
            <p className="text-slate-300">
              يحق لك في أي وقت طلب تصدير أو حذف حسابك وكافة بيانات منشأتك نهائياً عبر مراسلتنا على واتساب الدعم الفني: <span dir="ltr" className="font-bold text-emerald-400">+90 536 319 18 20</span>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}