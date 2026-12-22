import React from "react";

interface RouteSkeletonProps {
  variant?: "cards" | "lesson" | "list" | "canvas";
}

/**
 * Inner white-panel skeleton only — the real Sidebar, Topbar, and glass shell
 * stay permanently mounted in src/app/(app)/layout.tsx so navigation is seamless.
 */
export function RouteSkeleton({ variant = "cards" }: RouteSkeletonProps) {
  return (
    <div className="space-y-5">
      <div className="h-1 w-full rounded-full af-nav-bar" />
      <div className="space-y-2.5">
        <div className="h-7 w-64 max-w-full rounded-lg af-skeleton" />
        <div className="h-4 w-96 max-w-full rounded af-skeleton" />
      </div>

      {variant === "lesson" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-2">
          <div className="xl:col-span-8 space-y-3">
            <div className="h-40 w-full rounded-2xl af-skeleton" />
            <div className="h-4 w-5/6 rounded af-skeleton" />
            <div className="h-4 w-2/3 rounded af-skeleton" />
            <div className="h-48 w-full rounded-2xl af-skeleton mt-4" />
          </div>
          <div className="xl:col-span-4 space-y-3">
            <div className="h-32 w-full rounded-2xl af-skeleton" />
            <div className="h-44 w-full rounded-2xl af-skeleton" />
          </div>
        </div>
      )}

      {variant === "canvas" && (
        <div className="h-[520px] w-full rounded-2xl border border-line af-skeleton" />
      )}

      {variant === "list" && (
        <div className="space-y-3 pt-2">
          <div className="h-20 w-full rounded-2xl af-skeleton" />
          <div className="h-20 w-full rounded-2xl af-skeleton" />
          <div className="h-20 w-full rounded-2xl af-skeleton" />
          <div className="h-20 w-full rounded-2xl af-skeleton" />
        </div>
      )}

      {variant === "cards" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <div className="h-40 rounded-2xl af-skeleton" />
          <div className="h-40 rounded-2xl af-skeleton" />
          <div className="h-40 rounded-2xl af-skeleton" />
          <div className="h-40 rounded-2xl af-skeleton" />
          <div className="h-40 rounded-2xl af-skeleton" />
          <div className="h-40 rounded-2xl af-skeleton" />
        </div>
      )}
    </div>
  );
}
