import { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400 font-bold">
          جاري تجهيز الحساب التجريبي الحي...
        </div>
      }
    >
      <DashboardClient mode="demo" />
    </Suspense>
  );
}