"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Map as MapIcon, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogTrackSummary } from "@/lib/content-store";
import { IslandMapView } from "@/components/interactive/meta/IslandMapView";

export interface RecommendedPath {
  id: string;
  title: string;
  desc: string;
  badge: string;
  steps: Array<{ label: string; href: string }>;
}

interface TracksCatalogueViewProps {
  initialTracks: CatalogTrackSummary[];
  recommendedPaths: RecommendedPath[];
}

export function TracksCatalogueView({
  initialTracks,
  recommendedPaths: paths,
}: TracksCatalogueViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [viewMode, setViewMode] = useState<"map" | "grid">("map");

  const categories = [
    "Semua",
    "Fondasi",
    "Bahasa",
    "Web",
    "Database",
    "DevOps",
    "Interview",
    "Arsitektur",
    "Keamanan",
    "ML & CV",
    "UI/UX",
  ];

  const filteredTracks =
    selectedCategory === "Semua"
      ? initialTracks
      : initialTracks.filter((t) => t.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">
              Katalog Jalur Belajar (Tracks)
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold border border-orange-500/20">
              {initialTracks.length} Track Lengkap
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Mulai dari fondasi komputasi tanpa pengalaman, lalu naik bertahap ke bahasa pemrograman, algoritma, dan arsitektur sistem.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-surface-100 border border-line self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition",
              viewMode === "map" ? "bg-ink-900 text-white shadow-sm" : "text-ink-600 hover:text-ink-900"
            )}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Peta Pulau
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition",
              viewMode === "grid" ? "bg-ink-900 text-white shadow-sm" : "text-ink-600 hover:text-ink-900"
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Kartu
          </button>
        </div>
      </div>

      {/* Interactive Archipelago Island Map */}
      {viewMode === "map" && <IslandMapView tracks={initialTracks} />}

      {/* Recommended Guided Paths (PRD §8) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-900">
          <Compass className="w-4 h-4 text-orange-500" />
          <span>Bingung Mulai dari Mana? Pilih Jalur Terpandu</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {paths.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-surface-50 border border-line space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-700 border border-orange-500/20">
                  {p.badge}
                </span>
                <h3 className="text-sm font-bold text-ink-900 pt-1">{p.title}</h3>
                <p className="text-xs text-ink-500 leading-relaxed">{p.desc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-line/70">
                {p.steps.map((s, i) => (
                  <React.Fragment key={s.href}>
                    {i > 0 && <ArrowRight className="w-3 h-3 text-ink-300" />}
                    <Link
                      href={s.href}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-line hover:border-orange-400 text-ink-700 hover:text-orange-600 transition"
                    >
                      {s.label}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition",
              selectedCategory === cat
                ? "bg-ink-900 text-white shadow-sm"
                : "bg-surface-100 text-ink-600 hover:bg-surface-200 hover:text-ink-900"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTracks.map((track) => (
          <Link
            key={track.id}
            href={`/tracks/${track.slug}`}
            className="p-5 rounded-card bg-surface-50 border border-line hover:border-orange-500/50 hover:shadow-card transition flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white text-ink-700 text-[11px] font-semibold border border-line">
                  {track.category}
                </span>
                <span className="text-[11px] text-ink-500 font-medium">
                  {track.levelRange}
                </span>
              </div>

              <div className="w-full h-32 rounded-2xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-3 border border-white/10 shadow-inner group-hover:scale-[1.02] transition-transform">
                <Image
                  src={track.emblem}
                  alt={track.title}
                  width={92}
                  height={92}
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div>
                <h3 className="text-base font-bold text-ink-900 group-hover:text-orange-600 transition">
                  {track.title}
                </h3>
                <p className="text-xs text-ink-500 mt-1 line-clamp-2 leading-relaxed">
                  {track.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-line/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-ink-600">
                <span>
                  {track.modulesCount} Modul • {track.lessonsCount} Lesson • {track.exercisesCount} Soal
                </span>
                <span className="font-mono font-bold text-orange-600">
                  {track.progressPercent}%
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{ width: `${track.progressPercent}%` }}
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
