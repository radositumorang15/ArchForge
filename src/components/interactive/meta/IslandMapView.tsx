"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogTrackSummary } from "@/lib/content-store";

interface IslandMapViewProps {
  tracks: CatalogTrackSummary[];
}

export function IslandMapView({ tracks }: IslandMapViewProps) {
  const masteredCount = tracks.filter((t) => t.progressPercent >= 100).length;
  const activeCount = tracks.filter((t) => t.progressPercent > 0 && t.progressPercent < 100).length;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#17130F] via-[#1E1813] to-[#261E17] border border-white/10 p-5 sm:p-6 text-white space-y-5 shadow-lg overflow-hidden relative">
      {/* Subtle archipelago grid backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(238,131,58,0.45) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
            <Compass className="w-3.5 h-3.5" />
            <span>Peta Pulau ArchForge</span>
          </div>
          <h2 className="text-lg font-bold mt-0.5">
            Jelajahi {tracks.length} Pulau Keahlian dari Fondasi sampai Expert
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
            {masteredCount} Dikuasai
          </span>
          <span className="px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30 font-semibold">
            {activeCount} Dijelajahi
          </span>
        </div>
      </div>

      {/* Connected Islands Grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tracks.map((track, idx) => {
          const mastered = track.progressPercent >= 100;
          const started = track.progressPercent > 0;
          return (
            <Link
              key={track.id}
              href={`/tracks/${track.slug}`}
              className={cn(
                "group relative p-4 rounded-2xl border transition-all duration-200 flex items-center gap-3.5 hover:-translate-y-0.5",
                mastered
                  ? "bg-emerald-500/10 border-emerald-400/40 hover:border-emerald-300"
                  : started
                  ? "bg-orange-500/10 border-orange-400/40 hover:border-orange-300"
                  : "bg-white/[0.04] border-white/10 hover:border-orange-400/50 hover:bg-white/[0.07]"
              )}
            >
              {/* Island Number Badge */}
              <span className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-[#17130F] border border-orange-400/40 text-[10px] font-mono font-bold text-orange-300 flex items-center justify-center shadow">
                {idx + 1}
              </span>

              {/* Emblem + Progress Ring */}
              <div className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke={mastered ? "#10B981" : "#EE833A"}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={`${(track.progressPercent / 100) * 150.8} 150.8`}
                  />
                </svg>
                <Image
                  src={track.emblem}
                  alt={track.title}
                  width={34}
                  height={34}
                  className="object-contain relative z-10 drop-shadow group-hover:scale-105 transition-transform"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-orange-300">Pulau {track.code}</span>
                  <span className="text-white/30">•</span>
                  <span className="text-white/60">{track.lessonsCount} materi</span>
                </div>
                <div className="text-sm font-bold text-white truncate group-hover:text-orange-300 transition">
                  {track.title.replace(/^Track [0-9A-Z]+ — /, "")}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-semibold",
                      mastered ? "text-emerald-300" : started ? "text-orange-300" : "text-white/50"
                    )}
                  >
                    {mastered ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Dikuasai
                      </>
                    ) : started ? (
                      <>
                        <Sparkles className="w-3 h-3" /> {track.progressPercent}% selesai
                      </>
                    ) : (
                      "Siap dijelajahi"
                    )}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/40 group-hover:text-orange-300 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
