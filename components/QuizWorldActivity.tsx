"use client";

import dynamic from "next/dynamic";

const HomeActivityZones = dynamic(
  () => import("@/components/HomeActivityZones"),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto min-h-[55vh] w-full max-w-6xl px-4 py-12" aria-live="polite">
        <div className="mx-auto max-w-3xl animate-pulse rounded-2xl bg-slate-100 p-8 text-center text-slate-600">
          Loading Quiz World…
        </div>
      </div>
    ),
  }
);

export default function QuizWorldActivity({ userId }: { userId: string | null }) {
  return <HomeActivityZones userId={userId} initialSection="games" standalone />;
}
