import { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400 font-bold">
          جاري فتح حسابك المشفّر في Mizan AI...
        </div>
      }
    >
      <DashboardClient mode="live" />
    </Suspense>
  );
}