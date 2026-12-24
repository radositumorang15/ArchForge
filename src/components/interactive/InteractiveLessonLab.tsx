"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { LessonInteractiveConfig } from "@/types/interactive";

const EngineFallback = () => (
  <div className="p-5 rounded-card bg-surface-50 border border-line space-y-3">
    <div className="h-5 w-48 rounded af-skeleton" />
    <div className="h-40 w-full rounded-xl af-skeleton" />
  </div>
);

const SwipeCardEngine = dynamic(
  () => import("./engines/SwipeCardEngine").then((m) => m.SwipeCardEngine),
  { ssr: false, loading: EngineFallback }
);

const StepRunnerEngine = dynamic(
  () => import("./engines/StepRunnerEngine").then((m) => m.StepRunnerEngine),
  { ssr: false, loading: EngineFallback }
);

const FlowSimulatorEngine = dynamic(
  () => import("./engines/FlowSimulatorEngine").then((m) => m.FlowSimulatorEngine),
  { ssr: false, loading: EngineFallback }
);

export function InteractiveLessonLab({ config }: { config: LessonInteractiveConfig }) {
  if (config.engine === "swipe-card") {
    return (
      <SwipeCardEngine
        lessonId={config.lessonId}
        featureTitle={config.featureTitle}
        tagline={config.tagline}
        payload={config.payload}
      />
    );
  }
  if (config.engine === "step-runner") {
    return (
      <StepRunnerEngine
        featureTitle={config.featureTitle}
        tagline={config.tagline}
        payload={config.payload}
      />
    );
  }
  if (config.engine === "flow-simulator") {
    return (
      <FlowSimulatorEngine
        featureTitle={config.featureTitle}
        tagline={config.tagline}
        payload={config.payload}
      />
    );
  }
  return null;
}
