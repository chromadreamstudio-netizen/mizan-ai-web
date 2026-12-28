"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { RefreshCw } from "lucide-react";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("جاري التحقق من حساب Google وتجهيز لوحتك...");

  useEffect(() => {
    async function finishAuth() {
      const sb = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || "",
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
      );

      const code = searchParams.get("code");
      if (code) {
        await sb.auth.exchangeCodeForSession(code).catch(() => null);
      }

      const { data } = await sb.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setStatus("تعذر إتمام الدخول؛ جاري إعادتك لصفحة التسجيل...");
        setTimeout(() => router.replace("/start?mode=login"), 1200);
        return;
      }

      try {
        const res = await fetch("/api/mizan/my-businesses", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        const json = await res.json();
        const list = Array.isArray(json.businesses) ? json.businesses : [];
        if (list.length > 0) {
          router.replace(`/dashboard?biz=${list[0].id}`);
        } else {
          router.replace("/start?step=setup");
        }
      } catch {
        router.replace("/start?step=setup");
      }
    }
    finishAuth();
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center">
      <RefreshCw className="h-8 w-8 animate-spin text-emerald-400" />
      <p className="mt-4 text-sm font-bold text-slate-200">{status}</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <CallbackHandler />
    </Suspense>
  );
}