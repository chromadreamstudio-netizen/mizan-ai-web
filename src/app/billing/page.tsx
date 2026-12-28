"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, CreditCard, Globe, MessageCircle, ShieldCheck } from "lucide-react";
import { COUNTRY_LIST, formatMoney, getCountryProfile } from "@/config/countries";

// ضع رقم واتساب المبيعات/التفعيل الخاص بك بالصيغة الدولية بدون +
const SALES_WHATSAPP = "905363191820";

function BillingContent() {
  const searchParams = useSearchParams();
  const [countryCode, setCountryCode] = useState("TR");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "quarterly">("monthly");

  useEffect(() => {
    const q = searchParams.get("country")?.toUpperCase();
    if (q) {
      setCountryCode(q);
      return;
    }
    const match = document.cookie.match(/(?:^|;\s*)mizan_country=([^;]+)/);
    if (match && match[1]) {
      setCountryCode(match[1].toUpperCase());
    }
  }, [searchParams]);

  const country = getCountryProfile(countryCode);
  const multiplier = billingCycle === "quarterly" ? 2.55 : 1; // خصم 15% للباقة الربع سنوية لتثبيت الكاش

  const starterPrice = Math.round(country.pricing.starterLocal * multiplier);
  const proPrice = Math.round(country.pricing.proLocal * multiplier);

  function buildWhatsappLink(planName: string, amountStr: string) {
    const cycleAr = billingCycle === "quarterly" ? "ربع سنوي (3 أشهر - خصم 15%)" : "شهري";
    const text = encodeURIComponent(
      `السلام عليكم، أرغب بتفعيل اشتراك Mizan AI\n• الدولة: ${country.nameAr}\n• الباقة: ${planName} (${cycleAr})\n• القيمة: ${amountStr}\n• طريقة الدفع المفضلة: ${country.paymentMethods[0]}`
    );
    return `https://wa.me/${SALES_WHATSAPP}?text=${text}`;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للوحة المدير المالي
          </Link>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs">
            <Globe className="h-4 w-4 text-emerald-400" />
            <select
              value={country.code}
              onChange={(e) => setCountryCode(e.target.value)}
              className="bg-transparent font-bold text-slate-100 focus:outline-none cursor-pointer"
            >
              {COUNTRY_LIST.map((c) => (
                <option key={c.code} value={c.code} className="bg-slate-900">
                  {c.flag} {c.nameAr} ({c.currencyCode})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 text-xs font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            ضمان استرداد القيمة — إذا لم يكشف ميزان هدراً يفوق ضعف الاشتراك، لا تدفع شيئاً
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            تفعيل اشتراك Mizan AI في {country.flag} {country.nameAr}
          </h1>

          {/* التبديل بين الشهري والربع سنوي */}
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                billingCycle === "monthly" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
              }`}
            >
              اشتراك شهري
            </button>
            <button
              onClick={() => setBillingCycle("quarterly")}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                billingCycle === "quarterly" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
              }`}
            >
              ربع سنوي (وفر 15% 🔥)
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* الباقة الأساسية */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between space-y-6">
            <div>
              <h2 className="text-lg font-extrabold text-white">الباقة الأساسية (فرع واحد)</h2>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">
                  {formatMoney(starterPrice, country)}
                </span>
                <span className="text-xs text-slate-400">
                  / {billingCycle === "quarterly" ? "3 أشهر" : "شهرياً"}
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>قراءة وترجمة 300 فاتورة شهرياً (تركية/عربية)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>بطاقة الصناديق الـ 4 الليلية + رادار القتلة الـ 11</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>عزل صلاحيات حتى 2 موظف كاشير عبر واتساب</span>
                </li>
              </ul>
            </div>

            <a
              href={buildWhatsappLink("الأساسية", formatMoney(starterPrice, country))}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 py-3.5 text-sm font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
            >
              <MessageCircle className="h-4 w-4" />
              تفعيل فوري عبر ({country.paymentMethods[0]})
            </a>
          </div>

          {/* الباقة الاحترافية */}
          <div className="rounded-2xl border-2 border-emerald-500 bg-slate-900 p-6 flex flex-col justify-between space-y-6 shadow-xl shadow-emerald-500/10">
            <div>
              <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-extrabold text-emerald-300">
                الأكثر توفيراً للأرباح
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-white">الباقة الاحترافية (CFO كامل)</h2>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-emerald-400">
                  {formatMoney(proPrice, country)}
                </span>
                <span className="text-xs text-slate-400">
                  / {billingCycle === "quarterly" ? "3 أشهر" : "شهرياً"}
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>حتى 1,200 فاتورة شهرياً + رادار ارتفاع أسعار الموردين</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>محاكي القرارات «اسأل قبل ما تغلط» غير محدود</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>تقرير صدمة الإثنين الأسبوعي (PDF + واتساب)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>حتى 3 فروع + 10 موظفين معزولي الصلاحيات</span>
                </li>
              </ul>
            </div>

            <a
              href={buildWhatsappLink("الاحترافية CFO", formatMoney(proPrice, country))}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              <CreditCard className="h-4 w-4" />
              فعّل الباقة الاحترافية الآن ({country.paymentMethods[0]})
            </a>
          </div>
        </div>

        {/* صندوق توضيح وسائل الدفع المحلية في دولة الزائر */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-xs text-slate-300 space-y-2">
          <p className="font-extrabold text-white">
            وسائل التحصيل المعتمدة في {country.flag} {country.nameAr}:
          </p>
          <p>{country.paymentMethods.join("  •  ")}</p>
          <p className="text-slate-400">
            يتم تفعيل حسابك خلال أقل من 10 دقائق بعد تأكيد التحويل أو الدفع الإلكتروني، مع فاتورة اشتراك رسمية وإيصال القيمة الشهري.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400 font-bold">
          جاري تحميل خطط الاشتراك...
        </div>
      }
    >
      <BillingContent />
    </Suspense>
  );
}