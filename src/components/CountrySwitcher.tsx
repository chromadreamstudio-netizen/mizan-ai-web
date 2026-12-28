"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { COUNTRY_LIST, type CountryProfile } from "@/config/countries";

interface Props {
  currentCountry: CountryProfile;
}

export function CountrySwitcher({ currentCountry }: Props) {
  const router = useRouter();

  function handleChange(code: string) {
    document.cookie = `mizan_country=${code}; path=/; max-age=2592000; samesite=lax`;
    router.push(`/?country=${code}`);
    router.refresh();
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-sm">
      <Globe className="h-4 w-4 text-emerald-400 shrink-0" />
      <select
        aria-label="اختر الدولة والعملة"
        value={currentCountry.code}
        onChange={(e) => handleChange(e.target.value)}
        className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer"
      >
        {COUNTRY_LIST.map((c) => (
          <option key={c.code} value={c.code} className="bg-slate-900 text-slate-100">
            {c.flag} {c.nameAr} ({c.currencyCode})
          </option>
        ))}
      </select>
    </div>
  );
}