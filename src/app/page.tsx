import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import { DEFAULT_COUNTRY_CODE } from "@/config/countries";
import { LandingInteractive } from "@/components/LandingInteractive";

async function GeoLanding() {
  const [hdrs, cks] = await Promise.all([headers(), cookies()]);
  const code =
    hdrs.get("x-mizan-country") ||
    cks.get("mizan_country")?.value ||
    DEFAULT_COUNTRY_CODE;

  return <LandingInteractive initialCountryCode={code.toUpperCase()} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400 font-bold">
          جاري تجهيز Mizan AI حسب دولتك...
        </div>
      }
    >
      <GeoLanding />
    </Suspense>
  );
}