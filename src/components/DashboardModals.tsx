"use client";

import { useEffect, useState } from "react";
import { Mic, X } from "lucide-react";

export function QuickRecordModal({
  open,
  initialTab,
  onClose,
  businessId,
  businessName,
  currency,
  isDemo,
  waCfoUrl,
  getFreshToken,
  onSaved,
}: {
  open: boolean;
  initialTab: "sale" | "expense";
  onClose: () => void;
  businessId: string;
  businessName: string;
  currency: string;
  isDemo: boolean;
  waCfoUrl: string;
  getFreshToken: () => Promise<string>;
  onSaved: () => Promise<void>;
}) {
  const [recordTab, setRecordTab] = useState<"sale" | "expense">(initialTab);
  const [cashInput, setCashInput] = useState("");
  const [cardInput, setCardInput] = useState("");
  const [deliveryInput, setDeliveryInput] = useState("");
  const [deliveryCommInput, setDeliveryCommInput] = useState("");
  const [savingSale, setSavingSale] = useState(false);
  const [saleSavedMsg, setSaleSavedMsg] = useState("");

  const [expType, setExpType] = useState("cash_cogs");
  const [expAmount, setExpAmount] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [savingExp, setSavingExp] = useState(false);
  const [expSavedMsg, setExpSavedMsg] = useState("");

  useEffect(() => {
    if (open) {
      setRecordTab(initialTab);
      setSaleSavedMsg("");
      setExpSavedMsg("");
    }
  }, [open, initialTab]);

  if (!open) return null;

  async function handleSaveDailySale(e: React.FormEvent) {
    e.preventDefault();
    if (isDemo) {
      setSaleSavedMsg("ℹ️ هذا حساب تجريبي؛ افتح حسابك المجاني لحفظ مبيعات مشروعك.");
      return;
    }
    setSavingSale(true);
    setSaleSavedMsg("");
    try {
      const token = await getFreshToken();
      const res = await fetch("/api/mizan/daily-sale", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          business_id: businessId,
          cash_sales: Number(cashInput || 0),
          card_sales: Number(cardInput || 0),
          delivery_gross_sales: Number(deliveryInput || 0),
          delivery_commission: Number(deliveryCommInput || 0),
          delivery_packaging_cost: Math.round(Number(deliveryInput || 0) * 0.04),
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setSaleSavedMsg("✅ تم حفظ إغلاق اليوم وتحديث درجة الصحة وقوائم الـ CFO!");
        setCashInput("");
        setCardInput("");
        setDeliveryInput("");
        setDeliveryCommInput("");
        await onSaved();
      } else {
        setSaleSavedMsg(`❌ ${json.error || "فشل الحفظ"}`);
      }
    } finally {
      setSavingSale(false);
    }
  }

  async function handleSaveExpense(e: React.FormEvent) {
    e.preventDefault();
    if (isDemo) {
      setExpSavedMsg("ℹ️ هذا حساب تجريبي؛ افتح حسابك المجاني لتسجيل مشترياتك ومصاريفك.");
      return;
    }
    if (!expAmount || Number(expAmount) <= 0) return;
    setSavingExp(true);
    setExpSavedMsg("");
    try {
      const token = await getFreshToken();
      const res = await fetch("/api/mizan/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          business_id: businessId,
          expense_type: expType,
          amount_local: Number(expAmount),
          description: expDesc,
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setExpSavedMsg(`✅ تم التسجيل ($${json.amount_usd}) وتحديث COGS وشلال الأرباح والتنبؤ!`);
        setExpAmount("");
        setExpDesc("");
        await onSaved();
      } else {
        setExpSavedMsg(`❌ ${json.detail || json.error || "تعذر الحفظ"}`);
      }
    } finally {
      setSavingExp(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/85 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-slate-700 bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-white">تسجيل سريع — {businessName}</h3>
            <p className="text-[11px] text-slate-400">يحدّث درجة الصحة وشلال الأرباح وبيان التدفق النقدي فوراً</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 rounded-xl bg-slate-950 p-1 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setRecordTab("sale")}
            className={`flex-1 rounded-lg py-2 transition ${recordTab === "sale" ? "bg-emerald-500 text-slate-950" : "text-slate-400"}`}
          >
            💰 إغلاق المبيعات (Z-Report)
          </button>
          <button
            type="button"
            onClick={() => setRecordTab("expense")}
            className={`flex-1 rounded-lg py-2 transition ${recordTab === "expense" ? "bg-amber-500 text-slate-950" : "text-slate-400"}`}
          >
            🛒 مشتريات كاش / مصروف
          </button>
        </div>

        {recordTab === "sale" ? (
          <form onSubmit={handleSaveDailySale} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-300">الكاش ({currency})</span>
                <input type="number" placeholder="0" value={cashInput} onChange={(e) => setCashInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">الشبكة / البطاقة</span>
                <input type="number" placeholder="0" value={cardInput} onChange={(e) => setCardInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">مبيعات التوصيل</span>
                <input type="number" placeholder="0" value={deliveryInput} onChange={(e) => setDeliveryInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">عمولة التوصيل</span>
                <input type="number" placeholder="0" value={deliveryCommInput} onChange={(e) => setDeliveryCommInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
              </label>
            </div>
            <button type="submit" disabled={savingSale} className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
              {savingSale ? "جاري الحفظ..." : "احفظ الإغلاق ووزّع الصناديق الـ 4"}
            </button>
            {saleSavedMsg && <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-emerald-300">{saleSavedMsg}</p>}
          </form>
        ) : (
          <form onSubmit={handleSaveExpense} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-300">النوع</span>
                <select value={expType} onChange={(e) => setExpType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white">
                  <option value="cash_cogs">🛒 مشتريات كاش بدون فاتورة (خضار/لحوم/خامات)</option>
                  <option value="owner_drawing">👤 سحب شخصي للمالك</option>
                  <option value="maintenance">🔧 صيانة وطوارئ</option>
                  <option value="marketing">📣 إعلانات وتسويق</option>
                  <option value="utilities">⚡ كهرباء / غاز / ماء</option>
                  <option value="other">🧾 مصروف تشغيلي آخر</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">المبلغ ({currency})</span>
                <input type="number" required placeholder="0" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
              </label>
            </div>
            {expType === "cash_cogs" && (
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                ✅ تُضاف تلقائياً إلى تكلفة البضاعة (COGS) في قائمة الدخل دون الحاجة لفاتورة مطبوعة — وبخصوصية تامة.
              </p>
            )}
            <input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="وصف مختصر (مثال: خضار يومي من السوق)..." className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white" />
            <button type="submit" disabled={savingExp} className="w-full rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
              {savingExp ? "جاري التسجيل..." : "سجّل في الخزنة وحدث الأرباح"}
            </button>
            {expSavedMsg && <p className="rounded-xl bg-slate-950 p-2.5 text-xs font-bold text-amber-300">{expSavedMsg}</p>}
          </form>
        )}

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-emerald-200 font-bold">🎙️ تقدر تسجل مشتريات الكاش بالصوت أيضاً!</span>
          <a href={waCfoUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded-lg bg-emerald-500 px-3 py-1.5 font-extrabold text-slate-950">
            واتساب الصوتي
          </a>
        </div>
      </div>
    </div>
  );
}

export function QuickGuideModal({
  open,
  onClose,
  waCfoUrl,
}: {
  open: boolean;
  onClose: () => void;
  waCfoUrl: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-extrabold text-white">دليل التشغيل السريع — Mizan AI</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3 text-xs leading-relaxed text-slate-300">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
            <p className="flex items-center gap-1.5 font-extrabold text-emerald-300">
              <Mic className="h-4 w-4" />
              1. المدير المالي الصوتي (حتى للمشتريات بدون فاتورة)
            </p>
            <p className="mt-1">
              أرسل رسالة صوتية 5 ثوانٍ على واتساب: «اليوم بعنا 20 ألف كاش واشتريت خضار بـ 1800 بدون فاتورة وسحبت 1500»، فيوزّعها تلقائياً في شلال الأرباح!
            </p>
            <a href={waCfoUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950">
              افتح واتساب Mizan CFO
            </a>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
            <p className="font-extrabold text-sky-300">2. تقارير الـ CFO الدورية والتنبؤ لـ 30 يوماً</p>
            <p className="mt-1">بدّل بين الأسبوعي والشهري والربع سنوي والسنوي لمقارنة أدائك وكشف خطر السيولة قبل موعد الإيجار والضريبة بأسبوعين.</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
            <p className="font-extrabold text-amber-300">3. خصوصية 100% بلا أي ربط ضريبي</p>
            <p className="mt-1">بياناتك مشفّرة ومعزولة في خزنتك الخاصة؛ لا نربط حسابك بأي جهة ضريبية ولا يرى الكاشير أرباحك.</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="w-full rounded-xl bg-slate-800 py-3 text-xs font-extrabold text-white">
          إغلاق الدليل
        </button>
      </div>
    </div>
  );
}