"use client";

import { useEffect, useState } from "react";
import { Camera, CheckCheck, Flame, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { CountryProfile, formatMoney } from "@/config/countries";

export function WhatsappMotionDemo({ country }: { country: CountryProfile }) {
  const [step, setStep] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const isTurkey = country.code === "TR";
  const sampleInvoiceTotal = Math.round(240 * country.usdRate);
  const sampleVat = Math.round(sampleInvoiceTotal * (country.defaultVatRate / 100));
  const sampleDailySales = Math.round(520 * country.usdRate);
  const sampleTrust = Math.round(sampleDailySales * 0.44);
  const sampleBills = Math.round(sampleDailySales * 0.24);
  const sampleOwner = Math.round(sampleDailySales * 0.14);
  const sampleFreeProfit = sampleDailySales - sampleTrust - sampleBills - sampleOwner;

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      {/* توهج خلفي */}
      <div className="pointer-events-none absolute -inset-3 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/20 via-amber-500/10 to-sky-500/15 blur-2xl" />

      {/* هيكل الهاتف */}
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-700/80 bg-[#0b141a] shadow-2xl">
        {/* شريط واتساب العلوي */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#1f2c34] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-emerald-500/50 bg-[#050b18]">
              <img src="/logo.jpg" alt="Mizan CFO" className="h-full w-full object-cover scale-125" />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-[#1f2c34] bg-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-white flex items-center gap-1">
                Mizan CFO
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              </p>
              <p className="text-[10px] text-emerald-400">
                {step === 2 ? "يحلل الفاتورة الآن..." : "مديرك المالي الذكي • متصل"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(1)}
            title="إعادة العرض"
            className="rounded-lg border border-slate-700 bg-slate-900/60 p-1.5 text-slate-300 hover:text-emerald-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* ساحة المحادثة المتحركة */}
        <div className="min-h-[385px] space-y-2.5 p-3.5 text-[11px] leading-relaxed">
          {/* الخطوة 1: إرسال صورة فاتورة */}
          <div className="mr-auto max-w-[85%] rounded-2xl rounded-tl-sm bg-[#005c4b] p-2.5 text-white shadow transition-all duration-500">
            <div className="relative overflow-hidden rounded-xl border border-emerald-300/30 bg-slate-950/90 p-3">
              <div className="flex items-center justify-between text-[10px] text-slate-300">
                <span className="font-bold">{isTurkey ? "METRO GROSSMARKET FIŞ" : "فاتورة مورد مواد غذائية"}</span>
                <Camera className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <div className="mt-2 space-y-1 font-mono text-[10px] text-slate-400" dir="ltr">
                <p>{isTurkey ? "AYCICEK YAGI 18L ...... +14%" : "زيت قلي 18 لتر ......... +14%"}</p>
                <p>{isTurkey ? "TAVUK GOGUS 25KG ...... OK" : "صدور دجاج 25 كغ ....... طبيعي"}</p>
              </div>
              {/* خط المسح الليزري المتحرك */}
              {step <= 2 && (
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-emerald-400" />
                </div>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-emerald-100/80">
              <span>فاتورة اليوم (أرسلها الكاشير)</span>
              <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
            </div>
          </div>

          {/* الخطوة 2: جاري التحليل */}
          {step === 2 && (
            <div className="ml-auto inline-flex items-center gap-2 rounded-2xl rounded-tr-sm bg-[#202c33] px-3 py-2 text-emerald-300 animate-pulse">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Mizan CFO يقرأ ويترجم ويدقق الأسعار...</span>
            </div>
          )}

          {/* الخطوة 3+: رد الفاتورة وكشف زيادة المورد */}
          {step >= 3 && (
            <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm border border-slate-700/80 bg-[#202c33] p-3 text-slate-100 shadow transition-all duration-500">
              <p className="font-extrabold text-emerald-400">🧾 فاتورة مترجمة ومحفوظة (دقة 98%)</p>
              <p className="mt-1 text-slate-300">
                الإجمالي: <strong className="text-white">{formatMoney(sampleInvoiceTotal, country)}</strong>
                {country.defaultVatRate > 0 && (
                  <span> • الضريبة: <strong className="text-amber-300">{formatMoney(sampleVat, country)}</strong></span>
                )}
              </p>
              <div className="mt-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-2 text-[10.5px] text-rose-200">
                <p className="flex items-center gap-1 font-extrabold text-rose-300">
                  <Flame className="h-3.5 w-3.5 shrink-0" />
                  كشف تضخم صامت (+14%)!
                </p>
                <p className="mt-0.5">المورد رفع سعر «زيت القلي» عن الأسبوع الماضي دون إشعارك.</p>
              </div>
            </div>
          )}

          {/* الخطوة 4+: رسالة مبيعات الليلة */}
          {step >= 4 && (
            <div className="mr-auto max-w-[75%] rounded-2xl rounded-tl-sm bg-[#005c4b] px-3 py-2 text-white shadow">
              <p className="font-bold">مبيعات {sampleDailySales.toLocaleString("en-US")}</p>
              <div className="mt-0.5 flex justify-end">
                <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
              </div>
            </div>
          )}

          {/* الخطوة 5: بطاقة الصناديق الأربعة */}
          {step >= 5 && (
            <div className="ml-auto max-w-[94%] rounded-2xl rounded-tr-sm border border-emerald-500/35 bg-[#202c33] p-3 text-slate-100 shadow">
              <p className="font-extrabold text-white">📊 توزيع كاش الليلة (الصناديق الـ 4)</p>
              <div className="mt-1.5 space-y-1 text-[10.5px]">
                <p className="flex justify-between text-rose-300"><span>🔴 أمانات (ضريبة+موردين):</span><strong>{formatMoney(sampleTrust, country)}</strong></p>
                <p className="flex justify-between text-amber-300"><span>🟡 حصالة الإيجار والرواتب:</span><strong>{formatMoney(sampleBills, country)}</strong></p>
                <p className="flex justify-between text-sky-300"><span>🔵 راتبك + طوارئ 5%:</span><strong>{formatMoney(sampleOwner, country)}</strong></p>
                <p className="mt-1 flex justify-between border-t border-slate-700 pt-1 text-emerald-400 font-extrabold">
                  <span>🟢 ربحك الصافي الحر:</span>
                  <span>{formatMoney(sampleFreeProfit, country)}</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* مؤشر خطوات العرض */}
        <div className="flex items-center justify-center gap-1.5 border-t border-slate-800 bg-[#111b21] py-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStep(i)}
              className={`h-1.5 rounded-full transition-all ${step === i ? "w-6 bg-emerald-400" : "w-1.5 bg-slate-700"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}