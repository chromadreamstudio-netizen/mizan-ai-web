"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Flame, ShieldCheck, Sparkles } from "lucide-react";

const DEFAULT_COMM: Record<string, { pct: number; appLabel: string }> = {
  TR: { pct: 30, appLabel: "Trendyol / Yemeksepeti / Getir" },
  SA: { pct: 25, appLabel: "هنقرستيشن / جاهز / مرسول" },
  AE: { pct: 28, appLabel: "طلبات / ديليفرو / نون فود" },
  IQ: { pct: 20, appLabel: "توترز / طلباتي" },
  EG: { pct: 22, appLabel: "طلبات / المنيوز" },
};

function fmt(n: number, cur: string) {
  return `${Math.round(n).toLocaleString("en-US")} ${cur}`;
}

export function MenuProfitXray({
  currency,
  vatRate,
  countryCode,
}: {
  currency: string;
  vatRate: number;
  countryCode: string;
}) {
  const preset = DEFAULT_COMM[countryCode.toUpperCase()] || { pct: 25, appLabel: "تطبيقات التوصيل" };

  const [itemName, setItemName] = useState("وجبة شاورما / الصنف الأكثر مبيعاً");
  const [storePrice, setStorePrice] = useState(250);
  const [deliveryPrice, setDeliveryPrice] = useState(250);
  const [unitCost, setUnitCost] = useState(110);
  const [packagingCost, setPackagingCost] = useState(18);
  const [commissionPct, setCommissionPct] = useState(preset.pct);
  const [monthlyOrders, setMonthlyOrders] = useState(250);

  const safeVat = Math.max(0, Number(vatRate || 0)) / 100;
  const safeComm = Math.max(0, Math.min(85, Number(commissionPct || 0))) / 100;
  const safeStoreP = Math.max(0, Number(storePrice || 0));
  const safeDelivP = Math.max(0, Number(deliveryPrice || 0));
  const safeCost = Math.max(0, Number(unitCost || 0));
  const safePack = Math.max(0, Number(packagingCost || 0));
  const safeOrders = Math.max(0, Number(monthlyOrders || 0));

  // حساب ربح الصالة (بعد فصل أمانة الضريبة)
  const storeNetRev = safeStoreP / (1 + safeVat);
  const storeVat = safeStoreP - storeNetRev;
  const storeProfit = storeNetRev - safeCost;
  const storeMarginPct = storeNetRev > 0 ? Math.round((storeProfit / storeNetRev) * 100) : 0;

  // حساب ربح تطبيق التوصيل (الضريبة + العمولة على السعر + التغليف + التكلفة)
  const delivNetRev = safeDelivP / (1 + safeVat);
  const delivVat = safeDelivP - delivNetRev;
  const delivCommAmt = safeDelivP * safeComm;
  const delivProfit = delivNetRev - delivCommAmt - safeCost - safePack;
  const delivMarginPct = delivNetRev > 0 ? Math.round((delivProfit / delivNetRev) * 100) : 0;

  // صمام أمان رياضي: صافي المعامل بعد الضريبة والعمولة
  const keepFactor = 1 / (1 + safeVat) - safeComm;
  const impossible = keepFactor <= 0.02;
  const breakEvenDelivery = impossible ? 0 : (safeCost + safePack) / keepFactor;
  const targetUnitProfit = Math.max(storeProfit, safeCost * 0.25);
  const recommendedDeliveryPrice = impossible ? 0 : Math.ceil((safeCost + safePack + targetUnitProfit) / keepFactor);

  const monthlyDiff = (storeProfit - delivProfit) * safeOrders;
  const monthlyDelivTotal = delivProfit * safeOrders;

  const status = impossible || delivProfit < 0
    ? { tone: "rose", title: "🚨 نزيف مؤكد على تطبيق التوصيل!", icon: Flame }
    : delivMarginPct < 15
      ? { tone: "amber", title: "⚠️ ربح هش جداً — تشتغل لصالح تطبيق التوصيل", icon: AlertTriangle }
      : { tone: "emerald", title: "✅ تسعير صحي ومربح على التوصيل", icon: CheckCircle2 };

  const StatusIcon = status.icon;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* المدخلات السريعة */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-6 space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            أشعة إكس لتسعير الصنف والتوصيل ({preset.appLabel})
          </span>
          <h2 className="mt-1.5 text-base sm:text-lg font-extrabold text-white">
            هل وجبتك الأكثر مبيعاً تربح فعلاً أم تخسّرك في كل طلب؟
          </h2>
          <p className="text-xs text-slate-400">
            أدخل سعر وتكلفة أي صنف لنفصل لك الضريبة ({vatRate}%) والعمولة والتغليف ونعطيك السعر الآمن فوراً
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-slate-300">اسم الصنف أو الوجبة</span>
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-slate-300">سعر البيع بالصالة ({currency})</span>
              <input
                type="number"
                min={0}
                value={storePrice}
                onChange={(e) => setStorePrice(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">سعره في تطبيق التوصيل</span>
              <input
                type="number"
                min={0}
                value={deliveryPrice}
                onChange={(e) => setDeliveryPrice(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">التكلفة المباشرة (مواد خام)</span>
              <input
                type="number"
                min={0}
                value={unitCost}
                onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">تكلفة التغليف والعبوة</span>
              <input
                type="number"
                min={0}
                value={packagingCost}
                onChange={(e) => setPackagingCost(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
          </div>

          <label className="block space-y-1.5 pt-1">
            <div className="flex justify-between">
              <span className="text-slate-300">عمولة تطبيق التوصيل</span>
              <span className="font-extrabold text-amber-300">{commissionPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              value={commissionPct}
              onChange={(e) => setCommissionPct(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-300">عدد طلبات التوصيل الشهرية لهذا الصنف</span>
              <span className="font-extrabold text-sky-300">{monthlyOrders} طلب/شهر</span>
            </div>
            <input
              type="range"
              min={10}
              max={2000}
              step={10}
              value={monthlyOrders}
              onChange={(e) => setMonthlyOrders(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </label>
        </div>
      </div>

      {/* نتيجة الأشعة السينية الفورية */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-6 space-y-4">
        <div
          className={`rounded-2xl border p-4 space-y-1.5 ${
            status.tone === "rose"
              ? "border-rose-500/50 bg-rose-500/15"
              : status.tone === "amber"
                ? "border-amber-500/50 bg-amber-500/15"
                : "border-emerald-500/50 bg-emerald-500/15"
          }`}
        >
          <p className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
            <StatusIcon className="h-5 w-5 shrink-0" />
            {status.title}
          </p>
          <p className="text-xs text-slate-200">
            {impossible
              ? "نسبة العمولة مع الضريبة تبتلع كامل سعر البيع — لا يمكن تحقيق ربح بهذه النسبة!"
              : delivProfit < 0
                ? `تخسر ${fmt(Math.abs(delivProfit), currency)} في كل طلب توصيل لـ «${itemName}» = نزيف شهري ${fmt(Math.abs(monthlyDelivTotal), currency)}!`
                : `صافي ربحك في طلب التوصيل ${fmt(delivProfit, currency)} (هامش ${delivMarginPct}%) بإجمالي ${fmt(monthlyDelivTotal, currency)} شهرياً.`}
          </p>
        </div>

        {/* مقارنة الصالة مقابل التوصيل */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1.5">
            <p className="font-bold text-slate-400">🍽️ البيع داخل المحل</p>
            <p className={`text-xl font-extrabold ${storeProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {fmt(storeProfit, currency)}
            </p>
            <p className="text-[11px] text-slate-400">هامش: {storeMarginPct}% • ضريبة: {fmt(storeVat, currency)}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1.5">
            <p className="font-bold text-slate-400">🛵 عبر تطبيق التوصيل</p>
            <p className={`text-xl font-extrabold ${delivProfit >= 0 ? "text-amber-300" : "text-rose-400"}`}>
              {fmt(delivProfit, currency)}
            </p>
            <p className="text-[11px] text-slate-400">
              عمولة: {fmt(delivCommAmt, currency)} • ضريبة: {fmt(delivVat, currency)}
            </p>
          </div>
        </div>

        {/* السعر المقترح لحماية الأرباح */}
        {!impossible && (
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                السعر الآمن المقترح في تطبيق التوصيل
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white">
                {fmt(recommendedDeliveryPrice, currency)}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-200">
              حد التعادل (صفر ربح): <strong>{fmt(breakEvenDelivery, currency)}</strong>.
              {recommendedDeliveryPrice > safeDelivP && (
                <span>
                  {" "}رفع سعر التطبيق إلى <strong>{fmt(recommendedDeliveryPrice, currency)}</strong> يسترد لك{" "}
                  <strong className="text-emerald-300">{fmt(Math.max(0, monthlyDiff), currency)} شهرياً</strong> من هذا الصنف وحده!
                </span>
              )}
            </p>
            {recommendedDeliveryPrice > safeDelivP && (
              <button
                type="button"
                onClick={() => setDeliveryPrice(recommendedDeliveryPrice)}
                className="w-full rounded-xl bg-emerald-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition"
              >
                جرّب تطبيق السعر الآمن ({fmt(recommendedDeliveryPrice, currency)}) الآن
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}