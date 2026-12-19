"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  Play,
  Calendar,
  BookOpen,
  ArrowRight,
  Sparkles,
  Layers,
  CheckCircle2,
} from "lucide-react";
import type { CatalogTrackSummary } from "@/lib/content-store";

interface DashboardViewProps {
  user?: {
    name: string;
    role: string;
  } | null;
  tracks: CatalogTrackSummary[];
  stats: {
    tracks: number;
    modules: number;
    lessons: number;
    exercises: number;
    dsa: number;
    scenarios: number;
    projects: number;
  };
  completedCount: number;
  dueReviewCount: number;
  streakCurrent: number;
  streakLongest: number;
  completedProjectsCount: number;
  recentSubmissions: Array<{
    exercise_id: string;
    language: string;
    passed: boolean;
    created_at: string;
  }>;
}

export function DashboardView({
  user,
  tracks,
  stats,
  completedCount,
  dueReviewCount,
  streakCurrent,
  streakLongest,
  completedProjectsCount,
  recentSubmissions,
}: DashboardViewProps) {
  const overallPercent = stats.lessons > 0 ? Math.round((completedCount / stats.lessons) * 100) : 0;

  // Choose next recommended track: first incomplete track starting from Fondasi/Python
  const recommendedTrack = tracks.find((t) => t.progressPercent < 100) || tracks[0];
  const continueHref =
    recommendedTrack?.id === "fondasi"
      ? "/learn/fondasi/m0-1-cara-komputer/fondasi-cpu-memori-01"
      : recommendedTrack?.id === "python"
      ? "/learn/python/a1-dasar/python-var-tipe-01"
      : `/tracks/${recommendedTrack?.slug || "python"}`;

  return (
    <div className="space-y-6">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-line">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
            Halo, {user?.name || "Pelajar"}
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            {completedCount > 0
              ? `Kamu sudah menyelesaikan ${completedCount} dari ${stats.lessons} materi (${overallPercent}%). Pertahankan ritme belajarmu!`
              : "Selamat datang di ArchForge! Mulai dari Track 0 (Fondasi) atau langsung coba Python di browser."}
          </p>
        </div>

        <Link
          href="/review"
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-semibold text-xs sm:text-sm shadow-glow transition self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4 fill-current" />
          <span>
            Review SRS {dueReviewCount > 0 ? `(${dueReviewCount} Kartu)` : ""}
          </span>
        </Link>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Continue Learning */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-card bg-surface-50 border border-line shadow-card flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#1E1914] to-[#362C24] p-2 flex items-center justify-center flex-shrink-0 border border-white/10 shadow-lg">
                <Image
                  src={recommendedTrack?.emblem || "/assets/3d/emblem/emblem-python@2x.webp"}
                  alt={recommendedTrack?.title || "Track"}
                  width={64}
                  height={64}
                  className="object-contain drop-shadow"
                />
              </div>

              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-600 text-[11px] font-bold uppercase tracking-wider">
                  {completedCount > 0 ? "Lanjutkan Belajar" : "Rekomendasi Awal"}
                </span>
                <h3 className="text-lg font-bold text-ink-900 mt-1">
                  {recommendedTrack?.title}
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  {recommendedTrack?.modulesCount} Modul • {recommendedTrack?.lessonsCount} Lesson • {recommendedTrack?.exercisesCount} Soal
                </p>
              </div>
            </div>

            <Link
              href={continueHref}
              className="px-5 py-2.5 rounded-full bg-ink-900 hover:bg-black text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow transition self-start sm:self-auto whitespace-nowrap"
            >
              <span>{completedCount > 0 ? "Lanjutkan" : "Mulai Belajar"}</span>
              <Play className="w-3.5 h-3.5 fill-current" />
            </Link>
          </div>

          <div className="mt-6 pt-4 border-t border-line/80 relative z-10">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-ink-600">Progres Keseluruhan ({completedCount}/{stats.lessons} Lesson)</span>
              <span className="text-orange-600 font-mono">{overallPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-400 transition-all"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak & Quick Stats */}
        <div className="lg:col-span-4 p-5 rounded-card bg-surface-50 border border-line shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-red-500/10 text-red-600 flex items-center justify-center">
                <Flame className="w-5 h-5 fill-current text-status-danger" />
              </div>
              <div>
                <div className="text-base font-bold text-ink-900">
                  {streakCurrent} Hari Streak
                </div>
                <div className="text-[11px] text-ink-500">
                  Rekor terbaik: {streakLongest} hari
                </div>
              </div>
            </div>
            <Image
              src="/assets/3d/badge/badge-streak-7.webp"
              alt="Streak Badge"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-line text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-line">
              <div className="text-[10px] text-ink-500">Lesson Selesai</div>
              <div className="text-lg font-bold font-mono text-ink-900">{completedCount}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-line">
              <div className="text-[10px] text-ink-500">Proyek Terkumpul</div>
              <div className="text-lg font-bold font-mono text-ink-900">{completedProjectsCount}</div>
            </div>
          </div>
        </div>

        {/* Active Tracks */}
        <div className="lg:col-span-8 p-5 rounded-card bg-surface-0 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-500" />
              <h3 className="font-bold text-sm text-ink-900">Jalur Belajar Utama</h3>
            </div>
            <Link
              href="/tracks"
              className="text-xs font-semibold text-accent-ink hover:underline flex items-center gap-1"
            >
              <span>Semua {stats.tracks} Track</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tracks.slice(0, 6).map((trk) => (
              <Link
                key={trk.id}
                href={`/tracks/${trk.slug}`}
                className="p-3.5 rounded-xl bg-surface-50 border border-line hover:border-orange-500/40 transition group flex items-center gap-3.5"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-1.5 border border-white/10 flex-shrink-0">
                  <Image
                    src={trk.emblem}
                    alt={trk.title}
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-ink-900 truncate group-hover:text-orange-600 transition">
                    {trk.title}
                  </div>
                  <div className="text-[11px] text-ink-500 mt-0.5">
                    {trk.modulesCount} Modul • {trk.lessonsCount} Lesson
                  </div>
                  <div className="mt-2 w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-500 transition-all"
                      style={{ width: `${trk.progressPercent}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-ink-700">
                  {trk.progressPercent}%
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Today's Actions & Recent Activity */}
        <div className="lg:col-span-4 p-5 rounded-card bg-surface-0 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-500" />
              <h3 className="font-bold text-sm text-ink-900">Aksi Cepat Hari Ini</h3>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/review"
              className="p-3 rounded-xl bg-orange-50 border border-orange-200/70 flex items-center justify-between text-xs hover:border-orange-400 transition"
            >
              <div>
                <div className="font-bold text-orange-900">Sesi Review FSRS</div>
                <div className="text-[11px] text-orange-700">
                  {dueReviewCount > 0 ? `${dueReviewCount} kartu jatuh tempo` : "Mulai kartu pemanasan"}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-orange-600" />
            </Link>

            <Link
              href="/practice"
              className="p-3 rounded-xl bg-surface-50 border border-line flex items-center justify-between text-xs hover:border-orange-400 transition"
            >
              <div>
                <div className="font-bold text-ink-900">Latihan DSA (Pyodide)</div>
                <div className="text-[11px] text-ink-500">{stats.dsa} soal pola terverifikasi</div>
              </div>
              <ArrowRight className="w-4 h-4 text-ink-500" />
            </Link>

            <Link
              href="/system-design/url-shortener"
              className="p-3 rounded-xl bg-surface-50 border border-line flex items-center justify-between text-xs hover:border-orange-400 transition"
            >
              <div>
                <div className="font-bold text-ink-900">Simulator System Design</div>
                <div className="text-[11px] text-ink-500">{stats.scenarios} skenario interaktif</div>
              </div>
              <ArrowRight className="w-4 h-4 text-ink-500" />
            </Link>
          </div>

          {recentSubmissions.length > 0 && (
            <div className="pt-3 border-t border-line space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-400 flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> Latihan Terakhir
              </div>
              {recentSubmissions.slice(0, 3).map((s, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] text-ink-700">
                  <span className="truncate font-mono">{s.exercise_id}</span>
                  <span className={s.passed ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                    {s.passed ? "Lulus" : "Coba Lagi"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {recentSubmissions.length === 0 && (
            <div className="pt-3 border-t border-line text-[11px] text-ink-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Riwayat latihanmu akan muncul otomatis di sini.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
