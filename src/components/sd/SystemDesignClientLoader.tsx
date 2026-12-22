"use client";

import dynamic from "next/dynamic";
import type { RawSdScenario } from "@/lib/content-store";

const SystemDesignSimulator = dynamic(
  () => import("./SystemDesignSimulator").then((m) => m.SystemDesignSimulator),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4">
        <div className="h-1 w-full rounded-full af-nav-bar" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-8 w-64 rounded-xl af-skeleton" />
          <div className="h-9 w-40 rounded-full af-skeleton" />
        </div>
        <div className="h-[520px] w-full rounded-2xl border border-line af-skeleton" />
      </div>
    ),
  }
);

export function SystemDesignClientLoader(props: {
  initialScenarioId?: string;
  scenarios: RawSdScenario[];
}) {
  return <SystemDesignSimulator {...props} />;
}
