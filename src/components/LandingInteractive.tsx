"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Lock,
  MessageSquare,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { formatMoney, type CountryProfile } from "@/config/countries";
import { CountrySwitcher } from "./CountrySwitcher";

interface Props {
  country: CountryProfile;
  liveUsdRate: number;
}

export function LandingInteractive({ country, liveUsdRate }: Props) {
  // أرقام افتراضية ذكية متناسبة مع عملة كل دولة
  const defaultMonthlySales = Math.round(12000 * liveUsdRate);
  const [monthlySales, setMonthlySales] = useState<number>(defaultMonthlySales);
  const [monthlyRent, setMonthlyRent] = useState<number>(Math.round(defaultMonthlySales * 0.14));
  const [deliveryShare, setDeliveryShare] = useState<number>(35);
  const [wastePct, setWastePct] = useState<number>(8);

  // حساب فوري للنزيف الصامت (منطق المدير المالي الحتمي)
  const vatLocked =
    country.defaultVatRate > 0
      ? monthlySales - monthlySales / (1 + country.defaultVatRate / 100)
      : 0;
  const netSales = Math.max(1, monthlySales - vatLocked);
  const deliveryLeak = (monthlySales * (deliveryShare / 100)) * 0.28;
  const kitchenWasteLeak = netSales * (wastePct / 100);
  const rentRatio = (monthlyRent / netSales) * 100;
  const totalHiddenLeak = deliveryLeak + kitchenWasteLeak;
  const totalLeakUsd = liveUsdRate > 0 ? totalHiddenLeak / liveUsdRate : totalHiddenLeak;

  // توزيع كاش الليلة التمثيلي بعملة بلد الزائر
  const sampleDailyGross = Math.round(monthlySales / 30);
  const sampleVat =
    country.defaultVatRate > 0
      ? Math.round(sampleDailyGross - sampleDailyGross / (1 + country.defaultVatRate / 100))
      : 0;
  const sampleTrust = Math.round(sampleVat + (sampleDailyGross - sampleVat) * 0.34 + deliveryLeak / 30);
  const sampleFixed = Math.round((monthlyRent + monthlySales * 0.22) / 30);
  const sampleOwner = Math.round((monthlySales * 0.09) / 30);
  const sampleFreeProfit = sampleDailyGross - sampleTrust - sampleFixed - sampleOwner;

  const demoBizId =
    country.code === "SA" || country.code === "AE" || country.code === "KW" || country.code === "QA"
      ? "11111111-1111-4111-8111-111111111102"
      : "11111111-1111-4111-8111-111111111101";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-extrabold text-xl">
              م
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-white">Mizan AI</span>
                <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  CFO
                </span>
              </div>
              <p className="text-[11px] text-slate-400">المدير المالي الذكي ورادار النزيف</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CountrySwitcher currentCountry={country} />
            <Link
              href={`/dashboard?biz=${demoBizId}`}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
            >
              جرّب الداش بورد الحية
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* قسم البطل (Hero) المتكيف تلقائياً مع البلد */}
      <section className="relative overflow-hidden border-b border-slate-800/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-300">
              <span>{country.flag}</span>
              <span>{country.heroBadge}</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              محلك مزدحم والكاشير يرن..{" "}
              <span className="text-emerald-400">لكن أين تذهب الأرباح؟</span>
            </h1>

            <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
              {country.heroPainLine}
            </p>

            {/* نقاط الألم الخاصة بدولة الزائر */}
            <ul className="space-y-2.5">
              {country.painPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/dashboard?biz=${demoBizId}`}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
              >
                افتح الداش بورد التجريبية الآن
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <a
                href="#calculator"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-bold text-slate-100 hover:border-slate-500 transition"
              >
                <Calculator className="h-4 w-4 text-amber-400" />
                احسب نزيف مشروعك في 30 ثانية
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                خاص ومشفّر 100% (غير مرتبط بالضرائب)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                إدخال عبر واتساب في 60 ثانية يومياً
              </span>
              {country.dualUsdTracking && (
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  تتبع مزدوج بالدولار (1$ ≈ {liveUsdRate.toFixed(2)} {country.currencySymbol})
                </span>
              )}
            </div>
          </div>

          {/* بطاقة توزيع كاش الليلة الحية بعملة الزائر */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <p className="text-xs text-slate-400">بطاقة واتساب الليلية — الساعة 10 مساءً</p>
                  <h3 className="text-base font-bold text-white">توزيع كاش الليلة (الصناديق الـ 4)</h3>
                </div>
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-emerald-400">
                  {country.flag} {country.currencyCode}
                </span>
              </div>

              <div className="mb-4 rounded-xl bg-slate-950 p-3.5 flex items-center justify-between">
                <span className="text-xs text-slate-400">إجمالي الكاش الداخل اليوم</span>
                <span className="text-lg font-extrabold text-white">
                  {formatMoney(sampleDailyGross, country)}
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <div>
                    <p className="font-bold text-rose-300">🔴 صندوق الأمانات (ممنوع اللمس)</p>
                    <p className="text-[11px] text-slate-400">
                      ضريبة {country.defaultVatRate}% + تجديد الموردين + عمولات التوصيل
                    </p>
                  </div>
                  <span className="font-extrabold text-rose-300">
                    {formatMoney(sampleTrust, country)}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <div>
                    <p className="font-bold text-amber-300">🟡 حصالة الإيجار والرواتب المحملة</p>
                    <p className="text-[11px] text-slate-400">
                      شاملة أعباء العمالة المخفية (×{country.laborLoadFactor})
                    </p>
                  </div>
                  <span className="font-extrabold text-amber-300">
                    {formatMoney(sampleFixed, country)}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
                  <div>
                    <p className="font-bold text-sky-300">🔵 راتبك الشخصي + طوارئ 5%</p>
                    <p className="text-[11px] text-slate-400">يمنع سحب الدرج العشوائي</p>
                  </div>
                  <span className="font-extrabold text-sky-300">
                    {formatMoney(sampleOwner, country)}
                  </span>
                </div>

                <div
                  className={`flex items-center justify-between rounded-xl border p-3.5 ${
                    sampleFreeProfit >= 0
                      ? "border-emerald-500/40 bg-emerald-500/15"
                      : "border-rose-500/50 bg-rose-600/20"
                  }`}
                >
                  <div>
                    <p className="font-extrabold text-white">
                      {sampleFreeProfit >= 0 ? "🟢 الربح الصافي الحر اليوم" : "🚨 تنبيه: عجز يومي حقيقي!"}
                    </p>
                    <p className="text-[11px] text-slate-300">هذا هو الرقم الوحيد الذي يخصك فعلياً</p>
                  </div>
                  <span
                    className={`text-lg font-extrabold ${
                      sampleFreeProfit >= 0 ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {formatMoney(sampleFreeProfit, country)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* حاسبة اختبار اليوم التسعين التفاعلية بعملة الزائر */}
      <section id="calculator" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/30">
            <Radar className="h-3.5 w-3.5" />
            فحص الأشعة الفوري ({country.nameAr})
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            اختبار اليوم الـ 90: كم ينزف مشروعك بصمت كل شهر؟
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            حرّك المؤشرات بأرقام تقريبية لمشروعك وشاهد النزيف الخفي فوراً بـ ({country.currencyCode})
          </p>
        </div>

        <div className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-300">مبيعاتك الشهرية التقريبية</span>
                <span className="font-bold text-emerald-400">{formatMoney(monthlySales, country)}</span>
              </div>
              <input
                type="range"
                min={Math.round(2000 * liveUsdRate)}
                max={Math.round(60000 * liveUsdRate)}
                step={Math.max(1, Math.round(500 * liveUsdRate))}
                value={monthlySales}
                onChange={(e) => setMonthlySales(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-300">الإيجار الشهري</span>
                <span className="font-bold text-amber-400">{formatMoney(monthlyRent, country)}</span>
              </div>
              <input
                type="range"
                min={Math.round(300 * liveUsdRate)}
                max={Math.round(15000 * liveUsdRate)}
                step={Math.max(1, Math.round(100 * liveUsdRate))}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-300">
                  نسبة مبيعات تطبيقات التوصيل ({country.deliveryApps.slice(0, 2).join(" / ")}) أو الآجل
                </span>
                <span className="font-bold text-rose-400">{deliveryShare}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                value={deliveryShare}
                onChange={(e) => setDeliveryShare(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-300">تقدير الهدر وزيادة أسعار الموردين الصامتة</span>
                <span className="font-bold text-rose-400">{wastePct}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                value={wastePct}
                onChange={(e) => setWastePct(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-rose-500/30 bg-slate-950 p-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-rose-400">
                <TrendingDown className="h-5 w-5" />
                <span className="text-sm font-bold">تقدير النزيف الصامت الشهري</span>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-rose-400">
                  {formatMoney(Math.round(totalHiddenLeak), country)}
                </p>
                {country.dualUsdTracking && (
                  <p className="mt-1 text-xs text-slate-400">
                    ما يعادل تقريباً{" "}
                    <span className="font-bold text-amber-300">${Math.round(totalLeakUsd).toLocaleString()}</span>{" "}
                    شهرياً تتبخر دون أن تشعر!
                  </p>
                )}
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-3 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>أمانة الضريبة المحجوزة ({country.defaultVatRate}%):</span>
                  <span className="font-bold text-white">{formatMoney(Math.round(vatLocked), country)}</span>
                </div>
                <div className="flex justify-between">
                  <span>نسبة الإيجار من صافي مبيعاتك:</span>
                  <span className={`font-bold ${rentRatio > 12 ? "text-rose-400" : "text-emerald-400"}`}>
                    {rentRatio.toFixed(1)}% {rentRatio > 12 ? "(خطر >12%)" : "(آمن)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>قيمة اشتراك Mizan AI مقارنة بنزيفك:</span>
                  <span className="font-bold text-emerald-400">
                    أقل من {Math.max(1, Math.round((country.pricing.starterLocal / Math.max(1, totalHiddenLeak)) * 100))}% من النزيف!
                  </span>
                </div>
              </div>
            </div>

            <Link
              href={`/dashboard?biz=${demoBizId}`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              شاهد كيف يوقف ميزان هذا النزيف
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* قسم المزايا الخارقة التي لا يملكها محاسب تقليدي */}
      <section className="border-y border-slate-800/70 bg-slate-900/30 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              لماذا Mizan AI وليس برنامج محاسبة تقليدي؟
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">صفر هلوسة + إثبات بالصورة</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                الذكاء الاصطناعي يقرأ ويترجم الفواتير التركية والعربية فقط، بينما المعادلات المالية تُحسب بمحرك Python محاسبي صارم مع حفظ صورة كل فاتورة للرجوع إليها بضغطة زر.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">عزل الكاشير عن تقارير المالك</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                الموظف يصور الفواتير وإغلاق الكاشير عبر واتساب فقط دون أن يرى أرباحك، بينما تنبيهات العجز وارتفاع أسعار الموردين تصل لهاتفك الشخصي حصراً.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Wallet className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">محاكي «اسأل قبل ما تغلط»</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                قبل إطلاق خصم 15% أو حملة توصيل أو شراء بضاعة جملة، اختبر القرار على أرقامك الحقيقية ليريك ميزان هل ستربح أم ستدخل في عجز سيولة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* قسم الباقات المتكيفة تلقائياً بعملة الزائر (PPP Pricing) */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            باقات الاشتراك في {country.flag} {country.nameAr}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            تجربة مجانية 14 يوماً — إذا لم نكتشف لك هدراً يفوق ضعف الاشتراك، لا تدفع شيئاً.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* الباقة الأساسية */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">الباقة الأساسية (فرع واحد)</h3>
              <p className="mt-1 text-xs text-slate-400">مثالية للمطاعم والكافيهات والمحلات الصغيرة</p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">
                  {formatMoney(country.pricing.starterLocal, country)}
                </span>
                <span className="text-sm text-slate-400">/ شهرياً</span>
              </div>
              {country.dualUsdTracking && (
                <p className="mt-1 text-xs text-slate-400">
                  (ما يعادل ${country.pricing.starterUsd} شهرياً)
                </p>
              )}

              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>قراءة وترجمة حتى 300 فاتورة شهرياً عبر واتساب</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>بطاقة توزيع كاش الليلة (الصناديق الـ 4)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>رادار القتلة الـ 11 + تنبيه زيادة أسعار الموردين</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>عزل صلاحيات حتى 2 موظف كاشير</span>
                </li>
              </ul>
            </div>

            <Link
              href={`/dashboard?biz=${demoBizId}`}
              className="mt-8 block w-full rounded-xl border border-emerald-500/50 bg-emerald-500/10 py-3 text-center text-sm font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
            >
              ابدأ التجربة المجانية 14 يوماً
            </Link>
          </div>

          {/* الباقة الاحترافية */}
          <div className="relative rounded-2xl border-2 border-emerald-500 bg-slate-900 p-6 flex flex-col justify-between shadow-xl shadow-emerald-500/10">
            <span className="absolute -top-3 left-6 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-extrabold text-slate-950">
              الأكثر اختياراً
            </span>
            <div>
              <h3 className="text-lg font-bold text-white">الباقة الاحترافية (CFO كامل)</h3>
              <p className="mt-1 text-xs text-slate-400">للمشاريع الطموحة ومتعددة الفروع</p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-emerald-400">
                  {formatMoney(country.pricing.proLocal, country)}
                </span>
                <span className="text-sm text-slate-400">/ شهرياً</span>
              </div>
              {country.dualUsdTracking && (
                <p className="mt-1 text-xs text-slate-400">
                  (ما يعادل ${country.pricing.proUsd} شهرياً)
                </p>
              )}

              <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>كل مزايا الباقة الأساسية + حتى 1,200 فاتورة شهرياً</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>محاكي القرارات «اسأل قبل ما تغلط» غير محدود</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>تقرير صدمة الإثنين الأسبوعي (PDF + ملخص واتساب)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>تتبع حتى 3 فروع + 10 موظفين معزولي الصلاحيات</span>
                </li>
              </ul>
            </div>

            <Link
              href={`/dashboard?biz=${demoBizId}`}
              className="mt-8 block w-full rounded-xl bg-emerald-500 py-3 text-center text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              جرّب النسخة الاحترافية الآن
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          وسائل الدفع المتاحة في {country.nameAr}:{" "}
          <span className="font-semibold text-slate-200">{country.paymentMethods.join(" • ")}</span>
        </p>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Mizan AI — نظام ذكاء مالي داخلي خاص ومشفّر للمنشآت الصغيرة والمتوسطة.
      </footer>
    </div>
  );
}