"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Flame,
  Globe,
  Lock,
  MessageCircle,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { COUNTRY_LIST, formatMoney, getCountryProfile } from "@/config/countries";
import { WhatsappMotionDemo } from "./WhatsappMotionDemo";

// عند إنتاج فيديو تعريفي في Google Flow احفظه في public/promo.mp4 أو ضع رابط YouTube Embed هنا
const PROMO_VIDEO_URL = "";

const FAQS = [
  {
    q: "هل Mizan AI بديل للمحاسب القانوني أو برنامج الكاشير؟",
    a: "لا، هو شريكك المالي اليومي الذي يكملهما. المحاسب القانوني يعمل لأوراق الضرائب آخر الشهر، والكاشير يسجل المبيعات فقط؛ أما Mizan AI فيحمي جيبك كل ليلة ويكشف لك الهدر وزيادات الموردين وعمولات التوصيل قبل فوات الأوان.",
  },
  {
    q: "هل أحتاج خبرة محاسبية أو كمبيوتر لاستخدامه؟",
    a: "إطلاقاً. صُمم ليعمل من جوالك عبر واتساب (Mizan CFO) وتطبيق ويب عربي بسيط: صوّر الفاتورة أو أرسل رقم مبيعات اليوم، وخلال ثوانٍ تصلك خلاصة واضحة بالألوان (أحمر للخطر وأخضر للربح الحر).",
  },
  {
    q: "هل سيرى الكاشير أو الموظفون أرباحي الحقيقية؟",
    a: "مستحيل. النظام يعزل الصلاحيات 100%: الكاشير يرسل صور الفواتير وإغلاق المبيعات فقط ويستلم رسالة «تم الاستلام»، بينما تقارير الأرباح والـ 4 صناديق وتنبيهات النزيف تصل إلى رقم المالك وحده.",
  },
  {
    q: "كيف أضمن خصوصية أرقام ومستندات مشروعي؟",
    a: "لكل عميل حساب مشفّر ومعزول بالكامل (الدخول عبر Google أو البريد الإلكتروني) مع سياسات أمان RLS على مستوى قاعدة البيانات، لا يمكن لأي مستخدم آخر الاطلاع على أي رقم يخص منشأتك.",
  },
];

export function LandingInteractive({ initialCountryCode }: { initialCountryCode: string }) {
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const country = getCountryProfile(countryCode);

  // حاسبة صدمة اليوم الـ 90
  const [monthlySalesUsd, setMonthlySalesUsd] = useState(18000);
  const [deliveryShare, setDeliveryShare] = useState(35);
  const [wastePct, setWastePct] = useState(7);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const monthlySalesLocal = Math.round(monthlySalesUsd * country.usdRate);
  const deliveryLeakLocal = Math.round(monthlySalesLocal * (deliveryShare / 100) * 0.12);
  const wasteLeakLocal = Math.round(monthlySalesLocal * (wastePct / 100));
  const vatTrapLocal = Math.round(monthlySalesLocal * (country.defaultVatRate / 100));
  const total90DayBleedLocal = (deliveryLeakLocal + wasteLeakLocal) * 3;
  const total90DayBleedUsd = Math.round(total90DayBleedLocal / (country.usdRate || 1));

  function handleCountryChange(code: string) {
    setCountryCode(code);
    document.cookie = `mizan_country=${code}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 md:pb-12">
      {/* 1. الشريط العلوي المتجاوب 100% مع الجوال بدون تكسير */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 py-2.5">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-9 w-28 sm:h-10 sm:w-36 overflow-hidden rounded-xl border border-slate-800 bg-[#050b18]">
              <img src="/logo.jpg" alt="Mizan AI" className="h-full w-full object-cover object-center scale-125" />
            </div>
          </Link>

          {/* روابط الإبحار للشاشات المتوسطة والكبيرة */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-300">
            <a href="#pain" className="hover:text-emerald-400 transition">لماذا تخسر؟</a>
            <a href="#mizan-cfo" className="hover:text-emerald-400 transition">واتساب Mizan CFO</a>
            <a href="#how" className="hover:text-emerald-400 transition">كيف يعمل؟</a>
            <a href="#calculator" className="hover:text-emerald-400 transition">احسب نزيفك</a>
            <a href="#pricing" className="hover:text-emerald-400 transition">الباقات</a>
            <a href="#faq" className="hover:text-emerald-400 transition">أسئلة شائعة</a>
          </nav>

          {/* أدوات التحكم الواضحة على الجوال والكمبيوتر */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] sm:text-xs">
              <Globe className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <select
                value={country.code}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="max-w-[92px] sm:max-w-none bg-transparent font-bold text-slate-100 focus:outline-none cursor-pointer"
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-slate-100">
                    {c.flag} {c.nameAr} ({c.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/start?mode=login"
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold text-slate-200 hover:border-emerald-500/60 whitespace-nowrap"
            >
              دخول
            </Link>

            <Link
              href="/start"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
            >
              حساب مجاني
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* شريط إبحار سريع خاص بالجوال */}
        <div className="flex lg:hidden gap-2 overflow-x-auto border-t border-slate-900 px-3 py-2 text-[11px] font-bold text-slate-300">
          <a href="#pain" className="shrink-0 rounded-lg bg-slate-900 px-3 py-1">لماذا تخسر؟</a>
          <a href="#mizan-cfo" className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-emerald-300">واتساب Mizan CFO</a>
          <a href="#calculator" className="shrink-0 rounded-lg bg-slate-900 px-3 py-1">احسب نزيفك</a>
          <a href="#pricing" className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-amber-300">الباقات والاشتراك</a>
          <Link href="/demo" className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-emerald-300">الديمو الحي</Link>
        </div>
      </header>

      {/* 2. القسم الافتتاحي (Hero) — يصيب الألم ويُظهر الحل والربحية فوراً */}
      <section id="mizan-cfo" className="relative overflow-hidden border-b border-slate-900 px-4 pt-8 pb-14 sm:pt-14 sm:pb-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
              <span>{country.flag}</span>
              <span>{country.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.2] text-white">
              محلك مزدحم والكاشير يرنّ..{" "}
              <span className="bg-gradient-to-l from-emerald-400 to-amber-300 bg-clip-text text-transparent">
                فلماذا يفرغ جيبك آخر الشهر؟
              </span>
            </h1>

            <p className="text-sm sm:text-lg leading-relaxed text-slate-300">
              <strong className="text-white">Mizan AI</strong> هو <strong className="text-emerald-400">مديرك المالي الذكي عبر واتساب (Mizan CFO)</strong> لأصحاب المطاعم والمحلات. لا برامج محاسبة معقدة ولا جداول إكسل — {country.heroPainLine}
            </p>

            {/* القيمة الملموسة في 3 نقاط */}
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
              {country.painPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {/* أزرار التحويل الأساسية الواضحة على الجوال */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
              <Link
                href="/start"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-400 transition"
              >
                <Sparkles className="h-4 w-4" />
                افتح حسابك المجاني (14 يوماً)
                <ArrowLeft className="h-4 w-4" />
              </Link>

              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-6 py-4 text-sm font-bold text-white hover:border-emerald-500/60 transition"
              >
                <Play className="h-4 w-4 text-emerald-400" />
                شاهد الداش بورد التجريبية الآن
              </Link>

              <Link
                href={`/billing?country=${country.code}`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-4 text-sm font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
              >
                <CreditCard className="h-4 w-4" />
                الباقات والاشتراك
              </Link>
            </div>

            {/* أرقام الأثر الحقيقي */}
            <div className="grid grid-cols-3 gap-2.5 pt-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-center">
                <p className="text-lg sm:text-2xl font-extrabold text-emerald-400">+18%</p>
                <p className="text-[10px] sm:text-xs text-slate-400">متوسط استرداد الأرباح الضائعة</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-center">
                <p className="text-lg sm:text-2xl font-extrabold text-amber-300">8 ثوانٍ</p>
                <p className="text-[10px] sm:text-xs text-slate-400">لقراءة وترجمة فاتورة المورد</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-center">
                <p className="text-lg sm:text-2xl font-extrabold text-sky-400">100%</p>
                <p className="text-[10px] sm:text-xs text-slate-400">عزل الكاشير عن أرباح المالك</p>
              </div>
            </div>
          </div>

          {/* موشن جرافيك: محاكي واتساب Mizan CFO الحي */}
          <div className="lg:col-span-5">
            <div className="mb-3 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-emerald-300 border border-slate-800">
                <MessageCircle className="h-3.5 w-3.5" />
                شاهد كيف يعمل Mizan CFO حياً على واتساب
              </span>
            </div>
            <WhatsappMotionDemo country={country} />
          </div>
        </div>
      </section>

      {/* 3. قسم الألم والتحول: لماذا تخسر المشاريع المزدحمة؟ (قبل ميزان vs بعد ميزان) */}
      <section id="pain" className="mx-auto max-w-7xl px-4 py-14 space-y-8">
        <div className="mx-auto max-w-3xl text-center space-y-2.5">
          <span className="text-xs font-extrabold text-rose-400">الحقيقة التي لا يخبرك بها الكاشير</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            الفرق بين «مشروع يبيع كثيراً» و«مشروع يُغني صاحبه»
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            أغلب أصحاب المطاعم والمحلات لا يفشلون بسبب قلة الزبائن، بل لأن 11 قاتلاً مالياً صامتاً يبتلعون الكاش يومياً دون إنذار.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* بدون ميزان */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-300 font-extrabold text-base">
              <XCircle className="h-5 w-5" />
              إدارة المحل بالطريقة التقليدية (النزيف الصامت)
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
              <li>• تصرف من الدرج وتتفاجأ يوم الإيجار أو إقرار الضريبة أن الكاش لا يكفي.</li>
              <li>• المورد يرفع سعر اللحم أو الزيت أو التغليف 10% كل شهرين وأنت لا تنتبه للفواتير المكدسة.</li>
              <li>• تطبيقات التوصيل ({country.deliveryApps.slice(0, 2).join(" و")}) تلتهم 30% من الطلب وتبيع وجبات بخسارة صافية.</li>
              <li>• تعمل 14 ساعة يومياً ولا تعرف فعلياً هل ربحت اليوم أم استلفت من مال الموردين.</li>
            </ul>
          </div>

          {/* مع Mizan AI */}
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-base">
              <TrendingUp className="h-5 w-5" />
              مع Mizan AI وواتساب Mizan CFO (سيطرة كاملة)
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-100">
              <li>• كل ليلة يقسم ميزان كاش اليوم إلى <strong>4 صناديق</strong> لتعرف بالضبط ما هو «ربحك الحر» وما هو «أمانة ممنوع لمسها».</li>
              <li>• فور تصوير أي فاتورة، يترجمها ويقارن أسعارها بفواتيرك السابقة ويصرخ باللون الأحمر عند أي زيادة سعر.</li>
              <li>• قبل عمل أي خصم أو شراء بضاعة جملة، تختبر القرار في <strong>محاكي القرارات</strong> ليرد عليك باللون الأخضر أو الأحمر.</li>
              <li>• كل صباح إثنين يصلك <strong>تقرير صدمة الإثنين</strong> بأخطر 3 تسريبات لإغلاقها ورفع ربحك الصافي فوراً.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. قسم كيف يعمل في 60 ثانية + مساحة الفيديو التعريفي */}
      <section id="how" className="border-y border-slate-900 bg-slate-900/40 px-4 py-14">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold text-emerald-400">رحلة التشغيل اليومية في 60 ثانية</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">كيف يحمي Mizan AI أرباحك بدون أي تعقيد؟</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "صوّر الفاتورة أو أرسلها لواتساب",
                desc: "الكاشير أو أنت تصوّر فاتورة المورد (تركية أو عربية) على واتساب Mizan CFO أو من التطبيق — تُترجم وتُفصل ضريبتها وتُحفظ في 8 ثوانٍ.",
                icon: MessageCircle,
              },
              {
                num: "02",
                title: "أغلق اليوم بـ 30 ثانية (Z-Report)",
                desc: "أرسل «مبيعات 18500» على واتساب أو من شاشة النبض، فيقسمها المحرك الحتمي إلى 4 صناديق (الأمانات، الإيجار والرواتب، راتبك، والربح الحر).",
                icon: Wallet,
              },
              {
                num: "03",
                title: "اقطع النزيف وضاعف صافي ربحك",
                desc: "رادار القتلة الـ 11 ومحاكي القرارات يمنحانك قرارات فورية واضحة لوقف هدر المطبخ وتعديل أسعار التوصيل وحماية سيولتك.",
                icon: ShieldCheck,
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.num} className="rounded-2xl border border-slate-800 bg-slate-950 p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-extrabold text-emerald-500/40">{s.num}</span>
                    <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-extrabold text-white">{s.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-400">{s.desc}</p>
                </div>
              );
            })}
          </div>

          {/* بطاقة العرض المرئي / الفيديو التعريفي */}
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-l from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                  <Play className="h-3.5 w-3.5" />
                  جولة تنفيذية سريعة (60 ثانية)
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  شاهد لوحة المدير المالي الحية بأرقام مطعم حقيقي قبل أن تشترك
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                  جرّب بنفسك شاشة الصناديق الـ 4، رادار القتلة الـ 11، محاكي فخ الخصم، وارفع صورة فاتورة حقيقية من جوالك الآن لترى النتيجة بعينك.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    <Play className="h-4 w-4" />
                    افتح التجربة التفاعلية الآن
                  </Link>
                  {PROMO_VIDEO_URL && (
                    <button
                      onClick={() => setShowVideoModal(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-xs sm:text-sm font-bold text-white"
                    >
                      شاهد الفيديو التعريفي
                    </button>
                  )}
                </div>
              </div>

              {/* معاينة بصرية لمكونات اللوحة */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                  <Flame className="h-5 w-5 text-rose-400" />
                  <p className="mt-2 font-extrabold text-white">رادار القتلة الـ 11</p>
                  <p className="mt-1 text-[11px] text-slate-300">يرصد هدر المطبخ، جبل جليد العمالة، وفجوة السيولة.</p>
                </div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <Calculator className="h-5 w-5 text-amber-300" />
                  <p className="mt-2 font-extrabold text-white">محاكي «اسأل قبل ما تغلط»</p>
                  <p className="mt-1 text-[11px] text-slate-300">يمنعك من الخصومات الخاسرة وصفقات الجملة القاتلة للكاش.</p>
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <UserCheck className="h-5 w-5 text-emerald-400" />
                  <p className="mt-2 font-extrabold text-white">عزل تام للكاشير</p>
                  <p className="mt-1 text-[11px] text-slate-300">الموظف يدخل الفواتير فقط والأرباح سرّية لهاتف المالك.</p>
                </div>
                <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4">
                  <Lock className="h-5 w-5 text-sky-400" />
                  <p className="mt-2 font-extrabold text-white">حساب مستقل ومشفّر</p>
                  <p className="mt-1 text-[11px] text-slate-300">دخول فوري بحساب Google أو الإيميل بخصوصية 100%.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. حاسبة صدمة اليوم الـ 90 التفاعلية */}
      <section id="calculator" className="mx-auto max-w-5xl px-4 py-14">
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              اختبار صدمة اليوم الـ 90 المجاني ({country.flag} {country.nameAr})
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white">
              كم تخسر من أرباحك الصامتة كل 3 أشهر دون أن تشعر؟
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-7 space-y-5 text-xs sm:text-sm">
              <label className="block space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">مبيعاتك الشهرية التقريبية</span>
                  <span className="font-extrabold text-white">{formatMoney(monthlySalesLocal, country)}</span>
                </div>
                <input
                  type="range"
                  min={3000}
                  max={100000}
                  step={1000}
                  value={monthlySalesUsd}
                  onChange={(e) => setMonthlySalesUsd(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">نسبة طلبات تطبيقات التوصيل ({country.deliveryApps[0]})</span>
                  <span className="font-extrabold text-amber-300">{deliveryShare}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={deliveryShare}
                  onChange={(e) => setDeliveryShare(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">تقدير الهدر وزيادات الموردين الصامتة</span>
                  <span className="font-extrabold text-rose-400">{wastePct}%</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={15}
                  value={wastePct}
                  onChange={(e) => setWastePct(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </label>
            </div>

            <div className="md:col-span-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-center space-y-3">
              <p className="text-xs font-bold text-rose-200">النزيف الصامت المتوقع خلال 90 يوماً:</p>
              <p className="text-2xl sm:text-4xl font-extrabold text-rose-300">
                {formatMoney(total90DayBleedLocal, country)}
              </p>
              <p className="text-xs font-bold text-amber-300">≈ ${total90DayBleedUsd.toLocaleString("en-US")} قابلة للاسترداد!</p>
              {country.defaultVatRate > 0 && (
                <p className="text-[11px] text-slate-300">
                  + أمانة ضريبة شهرية واجبة الحجز: <strong>{formatMoney(vatTrapLocal, country)}</strong>
                </p>
              )}
              <Link
                href="/start"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                أوقف هذا النزيف الآن (14 يوماً مجاناً)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. الباقات والاشتراك بالعملة المحلية */}
      <section id="pricing" className="border-t border-slate-900 bg-slate-900/30 px-4 py-14">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold text-emerald-400">تسعير محلي ذكي — أقل من تكلفة وجبتين هدر باليوم</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              باقات الاشتراك في {country.flag} {country.nameAr}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              ابدأ بـ 14 يوماً مجاناً بالكامل — وإذا لم يكشف لك النظام هدراً يفوق ضعف الاشتراك، لا تدفع شيئاً.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between space-y-5">
              <div>
                <h3 className="text-lg font-extrabold text-white">الباقة الأساسية (فرع واحد)</h3>
                <p className="mt-3 text-3xl font-extrabold text-white">
                  {formatMoney(country.pricing.starterLocal, country)}
                  <span className="text-xs font-normal text-slate-400"> / شهرياً</span>
                </p>
                <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />300 فاتورة شهرياً (ترجمة وفصل ضريبة)</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />بطاقة الصناديق الـ 4 الليلية عبر واتساب</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />عزل صلاحيات حتى 2 موظف كاشير</li>
                </ul>
              </div>
              <Link
                href={`/billing?country=${country.code}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 py-3.5 text-sm font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
              >
                اشترك عبر ({country.paymentMethods[0]})
              </Link>
            </div>

            <div className="rounded-2xl border-2 border-emerald-500 bg-slate-950 p-6 flex flex-col justify-between space-y-5 shadow-xl shadow-emerald-500/10">
              <div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-extrabold text-emerald-300">
                  الأكثر طلباً لأصحاب المطاعم
                </span>
                <h3 className="mt-2 text-lg font-extrabold text-white">الباقة الاحترافية (CFO كامل)</h3>
                <p className="mt-3 text-3xl font-extrabold text-emerald-400">
                  {formatMoney(country.pricing.proLocal, country)}
                  <span className="text-xs font-normal text-slate-400"> / شهرياً</span>
                </p>
                <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-200">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />1,200 فاتورة شهرياً + رادار ارتفاع أسعار الموردين</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />محاكي القرارات «اسأل قبل ما تغلط» غير محدود</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />تقرير صدمة الإثنين الأسبوعي تلقائياً على واتساب</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />حتى 3 فروع + 10 موظفين معزولي الصلاحيات</li>
                </ul>
              </div>
              <Link
                href={`/billing?country=${country.code}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
              >
                <CreditCard className="h-4 w-4" />
                فعّل الباقة الاحترافية الآن
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. الأسئلة الشائعة */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-14 space-y-6">
        <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-white">أسئلة يطرحها كل صاحب مشروع قبل البداية</h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-3 p-4 text-right text-xs sm:text-sm font-extrabold text-white"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-emerald-400 transition ${openFaq === idx ? "rotate-180" : ""}`} />
              </button>
              {openFaq === idx && (
                <p className="border-t border-slate-800 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* التذييل مع روابط الخصوصية والشروط المطلوبة لـ Meta Ads وGoogle */}
      <footer className="border-t border-slate-900 px-4 py-8 text-center text-xs text-slate-500 space-y-3">
        <p className="font-bold text-slate-300">Mizan AI — المدير المالي الذكي ورادار حماية الكاش (23 دولة)</p>
        <div className="flex items-center justify-center gap-4 text-slate-400">
          <Link href="/privacy" className="hover:text-emerald-400 underline">سياسة الخصوصية</Link>
          <span>•</span>
          <Link href="/terms" className="hover:text-emerald-400 underline">شروط الاستخدام</Link>
          <span>•</span>
          <Link href={`/billing?country=${country.code}`} className="hover:text-emerald-400 underline">الباقات والاشتراك</Link>
        </div>
        <p>جميع الحقوق محفوظة © {new Date().getFullYear()} Kian Solutions</p>
      </footer>

      {/* شريط تحويل سفلي ذكي للجوال: يظهر فقط بعد التمرير للأسفل لتجنب تكرار زر الـ Hero */}
      {showStickyCta && (
        <div className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-slate-950/95 p-2.5 backdrop-blur-lg md:hidden">
          <div className="flex gap-2">
            <Link
              href="/start"
              className="flex-1 rounded-xl bg-emerald-500 py-3 text-center text-xs font-extrabold text-slate-950"
            >
              افتح حسابك مجاناً (14 يوم)
            </Link>
            <Link
              href="/demo"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-white"
            >
              الديمو الحي
            </Link>
          </div>
        </div>
      )}

      {/* نافذة الفيديو عند تفعيل PROMO_VIDEO_URL */}
      {showVideoModal && PROMO_VIDEO_URL && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-4 space-y-3">
            <iframe src={PROMO_VIDEO_URL} className="aspect-video w-full rounded-xl" allowFullScreen />
            <button onClick={() => setShowVideoModal(false)} className="w-full rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white">
              إغلاق الفيديو
            </button>
          </div>
        </div>
      )}
    </div>
  );
}