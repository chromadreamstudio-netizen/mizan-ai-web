"use client";

import { MessageCircle, TrendingDown } from "lucide-react";

interface PriceHikeAlert {
  id: string;
  title_ar: string;
  message_ar: string;
  impact_local: number;
  impact_usd: number;
}

export function PriceHikeCards({
  alerts,
  businessName,
  countryCode,
  currency,
}: {
  alerts: PriceHikeAlert[];
  businessName: string;
  countryCode: string;
  currency: string;
}) {
  if (!alerts || alerts.length === 0) return null;

  const isTurkey = countryCode.toUpperCase() === "TR";

  function buildArabicWaLink(a: PriceHikeAlert) {
    const text = [
      `السلام عليكم ورحمة الله، معكم إدارة *${businessName}*.`,
      `أثناء مراجعتنا الدورية لفواتير المشتريات اليوم، رصدنا ارتفاعاً في السعر:`,
      `• ${a.title_ar}`,
      `• ${a.message_ar}`,
      `نرجو مراجعة السعر معنا وتأكيد السعر المعتمد قبل طلبية التوريد القادمة للحفاظ على استمرار تعاملنا معكم. شكراً لتعاونكم.`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function buildTurkishWaLink(a: PriceHikeAlert) {
    const text = [
      `Merhaba, *${businessName}* yönetimi olarak yazıyoruz.`,
      `Son faturanızı önceki alımlarımızla karşılaştırdığımızda beklenmedik bir fiyat artışı tespit ettik (${Math.round(a.impact_local).toLocaleString("en-US")} ${currency} fark).`,
      `Detay: ${a.title_ar}`,
      `Bir sonraki siparişimizden önce fiyatı tekrar gözden geçirip bize dönüş yapmanızı rica ederiz. İyi çalışmalar.`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-amber-300">
          <TrendingDown className="h-5 w-5" />
          رادار التضخم الصامت + مواجهة المورد بضغطة زر
        </h2>
        <span className="text-[11px] font-bold text-amber-200/80">
          حوّل الرسالة للمورد مباشرة لاسترداد فرق السعر
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {alerts.map((a) => (
          <div key={a.id} className="rounded-xl border border-amber-500/30 bg-slate-950 p-4 flex flex-col justify-between gap-3">
            <div>
              <p className="font-bold text-amber-200 text-sm">{a.title_ar}</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">{a.message_ar}</p>
              <p className="mt-2 text-xs font-extrabold text-rose-400">
                الأثر المالي: {Math.round(a.impact_local).toLocaleString("en-US")} {currency} (${a.impact_usd})
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
              <a
                href={buildArabicWaLink(a)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-[11px] font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                مواجهة المورد (عربي)
              </a>
              {isTurkey && (
                <a
                  href={buildTurkishWaLink(a)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-2 text-[11px] font-extrabold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  مواجهة المورد (تركي 🇹🇷)
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}