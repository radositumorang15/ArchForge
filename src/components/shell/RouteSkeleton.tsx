import React from "react";

interface RouteSkeletonProps {
  variant?: "cards" | "lesson" | "list" | "canvas";
}

export function RouteSkeleton({ variant = "cards" }: RouteSkeletonProps) {
  return (
    <div className="min-h-screen w-full bg-[#0A0804] flex items-center justify-center p-0 md:p-3 lg:p-6">
      <div className="w-full max-w-[1720px] h-screen md:h-[calc(100vh-24px)] lg:h-[calc(100vh-48px)] flex flex-col md:flex-row rounded-none md:rounded-shell bg-white/[0.06] border border-white/[0.1] overflow-hidden">
        {/* Minimal sidebar shell placeholder */}
        <div className="hidden md:flex flex-col w-60 flex-shrink-0 border-r border-white/[0.08] bg-[#141210]/70 p-4 gap-3">
          <div className="h-8 w-32 rounded-lg bg-white/10" />
          <div className="h-3 w-20 rounded bg-white/5 mt-3" />
          <div className="h-9 w-full rounded-xl bg-white/10" />
          <div className="h-9 w-full rounded-xl bg-white/5" />
          <div className="h-9 w-full rounded-xl bg-white/5" />
          <div className="h-9 w-full rounded-xl bg-white/5" />
          <div className="h-9 w-full rounded-xl bg-white/5" />
        </div>

        {/* Main panel skeleton */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-14 px-5 flex items-center gap-3 border-b border-white/[0.08]">
            <div className="h-4 w-44 rounded bg-white/10" />
          </div>
          <div className="flex-1 p-2 sm:p-3 md:p-3.5">
            <div className="w-full h-full bg-white rounded-panel border border-line overflow-hidden flex flex-col">
              <div className="h-1 w-full af-nav-bar" />
              <div className="p-5 sm:p-7 space-y-5 flex-1">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
