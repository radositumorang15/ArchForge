"use client";

import React from "react";
import { Building2, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CityProjectItem {
  id: string;
  title: string;
  tier?: number;
  track?: string;
}

interface ProjectCityViewProps {
  projects: CityProjectItem[];
  completedIds: Set<string>;
}

export function ProjectCityView({ projects, completedIds }: ProjectCityViewProps) {
  const total = projects.length;
  const built = projects.filter((p) => completedIds.has(p.id)).length;
  const pct = total > 0 ? Math.round((built / total) * 100) : 0;

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#161310] via-[#1F1914] to-[#271F18] border border-white/10 p-5 text-white space-y-4 overflow-hidden relative shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
            <Building2 className="w-3.5 h-3.5" />
            <span>Kota Proyek Portofolio</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold mt-0.5">
            {built === 0
              ? "Lahan Siap Dibangun — Selesaikan Proyek Pertamamu!"
              : `${built} dari ${total} Gedung Proyek Sudah Menyala (${pct}%)`}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-xs font-mono font-bold text-orange-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {built}/{total} Gedung
          </span>
        </div>
      </div>

      {/* Skyline visualization */}
      <div className="pt-4 pb-2 px-2 rounded-xl bg-black/30 border border-white/5 overflow-x-auto">
        <div className="flex items-end gap-1.5 min-w-[520px] h-28">
          {projects.map((p, idx) => {
            const isBuilt = completedIds.has(p.id);
            const tier = p.tier || ((idx % 4) + 1);
            const heightPx = 36 + tier * 15 + ((idx * 7) % 14);
            return (
              <div
                key={p.id}
                title={`${p.title} (${isBuilt ? "Selesai & Menyala!" : "Belum dibangun"})`}
                className="flex-1 min-w-[14px] flex flex-col items-center justify-end group relative"
              >
                {isBuilt && (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 mb-1 flex-shrink-0" />
                )}
                <div
                  className={cn(
                    "w-full rounded-t-md border transition-all duration-300 relative overflow-hidden",
                    isBuilt
                      ? "bg-gradient-to-t from-orange-600 via-orange-500 to-amber-300 border-amber-200/70 shadow-[0_0_16px_rgba(238,131,58,0.45)]"
                      : "bg-white/[0.06] border-white/10 border-dashed hover:bg-white/15"
                  )}
                  style={{ height: `${heightPx}px` }}
                >
                  {/* Tiny illuminated windows */}
                  {isBuilt && (
                    <div className="grid grid-cols-2 gap-1 p-1 opacity-75">
                      <span className="h-1.5 rounded-xs bg-white/90" />
                      <span className="h-1.5 rounded-xs bg-white/70" />
                      <span className="h-1.5 rounded-xs bg-white/70" />
                      <span className="h-1.5 rounded-xs bg-white/90" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-orange-500/30 via-amber-400/50 to-orange-500/30 mt-0.5" />
      </div>

      <p className="text-[11px] text-white/60">
        Setiap proyek yang kamu kumpulkan (repo GitHub) otomatis menyalakan satu gedung di Kota Proyek dan muncul di halaman Portofolio publikmu.
      </p>
    </div>
  );
}
