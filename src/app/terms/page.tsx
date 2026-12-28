import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

export default function TermsPage() {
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
            <FileText className="h-6 w-6" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">شروط الاستخدام — Mizan AI</h1>
          </div>
          <p className="text-xs text-slate-400">آخر تحديث: ديسمبر 2026 — Kian Solutions</p>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">1. نطاق الخدمة</h2>
            <p className="text-slate-300">
              منصة Mizan AI هي أداة مساعدة للإدارة المالية اليومية، وتتبع السيولة، وتحليل الفواتير، وكشف الهدر التشغيلي. لا تُعد المنصة بديلاً عن المحاسب القانوني المعتمد لتقديم الإقرارات الضريبية الرسمية للدولة.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">2. التجربة المجانية والاشتراك</h2>
            <p className="text-slate-300">
              يحصل كل مشروع جديد على فترة تجريبية مجانية مدتها 14 يوماً بدون التزام. بعد انتهاء الفترة يمكنك اختيار الباقة الشهرية أو الربع سنوية المناسبة لبلدك عبر صفحة الاشتراك، أو الإلغاء في أي وقت دون رسوم خفية.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-extrabold text-white">3. مسؤولية دقة المدخلات</h2>
            <p className="text-slate-300">
              تعتمد دقة التقارير التنفيذية وتوزيع الصناديق الأربعة على دقة الفواتير وإغلاقات المبيعات اليومية التي يدخلها المالك أو الموظفون المصرّح لهم.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}