import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { getCountryProfile } from "@/config/countries";
import { LandingInteractive } from "@/components/LandingInteractive";

async function GeoLandingLoader() {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const countryCode =
    headerStore.get("x-mizan-country") ||
    cookieStore.get("mizan_country")?.value ||
    "TR";

  const country = getCountryProfile(countryCode);
  let liveUsdRate = country.usdRate;

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnon && country.currencyCode !== "USD") {
      const sb = createClient(supabaseUrl, supabaseAnon);
      const { data } = await sb
        .from("exchange_rates")
        .select("usd_rate, parallel_usd_rate")
        .eq("currency_code", country.currencyCode)
        .limit(1);
      if (data && data[0]) {
        liveUsdRate = Number(data[0].parallel_usd_rate || data[0].usd_rate || country.usdRate);
      }
    }
  } catch {
    // استخدام السعر الاحتياطي من countries.ts تلقائياً عند أي انقطاع
  }

  return <LandingInteractive country={country} liveUsdRate={liveUsdRate} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400 font-bold">
          جاري تهيئة Mizan AI حسب دولتك وعملتك...
        </div>
      }
    >
      <GeoLandingLoader />
    </Suspense>
  );
}