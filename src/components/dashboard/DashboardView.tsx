"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  Play,
  ArrowRight,
  Sparkles,
  BookOpen,
  Code2,
  Cpu,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogTrackSummary } from "@/lib/content-store";
import { DailyChallengeCard } from "@/components/interactive/meta/DailyChallengeCard";
import { ProgressRing, ActivityHeatmap } from "@/components/viz/LearningCharts";

type LearnerGoal = "beginner" | "interview" | "architect";

const GOAL_KEY = "archforge_learner_goal_v1";

const GOAL_META: Record<
  LearnerGoal,
  {
    title: string;
    subtitle: string;
    badge: string;
    startHref: string;
    startLabel: string;
    trackIds: string[];
  }
> = {
  beginner: {
    title: "Baru Belajar Coding dari Nol",
    subtitle: "Mulai pelan dari cara kerja komputer → Python dasar dengan praktik langsung di browser.",
    badge: "Paling Direkomendasikan",
    startHref: "/learn/fondasi/m0-1-cara-komputer/fondasi-cpu-memori-01",
    startLabel: "Mulai Pelajaran 1: CPU & Memori",
    trackIds: ["fondasi", "python", "rust"],
  },
  interview: {
    title: "Persiapan Live Coding & Interview",
    subtitle: "Fokus ke pola algoritma DSA (Python di Pyodide) lalu simulasi wawancara terstruktur.",
    badge: "Fokus Karier",
    startHref: "/practice/dsa-two-pointers-01",
    startLabel: "Coba Soal Pertama (Two Pointers)",
    trackIds: ["python", "dsa", "interview"],
  },
  architect: {
    title: "Belajar Arsitektur & System Design",
    subtitle: "Kuasai estimasi kapasitas, caching, load balancer, dan praktik langsung di kanvas simulator.",
    badge: "Level Lanjut",
    startHref: "/learn/system-design/f1-fondasi/system-design-estimasi-01",
    startLabel: "Mulai: Estimasi Kapasitas & SLO",
    trackIds: ["system-design", "arsitek", "rust"],
  },
};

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
  const [goal, setGoal] = useState<LearnerGoal>("beginner");
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GOAL_KEY) as LearnerGoal | null;
      if (saved && GOAL_META[saved]) {
        setGoal(saved);
      } else {
        setShowGoalPicker(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const chooseGoal = (g: LearnerGoal) => {
    setGoal(g);
    setShowGoalPicker(false);
    try {
      window.localStorage.setItem(GOAL_KEY, g);
    } catch {
      // ignore
    }
  };

  const activeGoal = GOAL_META[goal];
  const focusedTracks = activeGoal.trackIds
    .map((id) => tracks.find((t) => t.id === id))
    .filter((t): t is CatalogTrackSummary => Boolean(t));

  const overallPercent = stats.lessons > 0 ? Math.round((completedCount / stats.lessons) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Calm Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
            Halo, {user?.name || "Pelajar"}
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Fokus hari ini cukup 1 langkah kecil yang jelas — tidak perlu membuka semuanya sekaligus.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGoalPicker((v) => !v)}
          className="px-3.5 py-2 rounded-full bg-surface-100 hover:bg-surface-200 border border-line text-xs font-semibold text-ink-700 inline-flex items-center gap-1.5 transition"
        >
          <Compass className="w-3.5 h-3.5 text-orange-500" />
          <span>{showGoalPicker ? "Tutup Pilihan Tujuan" : "Ubah Tujuan Belajar"}</span>
        </button>
      </div>

      {/* 2. Optional 1-Click Onboarding Picker (First Visit) */}
      {showGoalPicker && (
        <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-3">
          <div className="text-sm font-bold text-ink-900">
            Apa tujuan belajarmu sekarang? (Supaya tampilan lebih fokus & tidak bingung)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(Object.entries(GOAL_META) as Array<[LearnerGoal, (typeof GOAL_META)[LearnerGoal]]>).map(
              ([key, info]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => chooseGoal(key)}
                  className={cn(
                    "p-4 rounded-xl border text-left transition space-y-1.5 bg-white hover:border-orange-500",
                    goal === key ? "border-orange-500 ring-2 ring-orange-200" : "border-line"
                  )}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {info.badge}
                  </span>
                  <div className="text-sm font-bold text-ink-900 pt-1">{info.title}</div>
                  <p className="text-xs text-ink-500 leading-relaxed">{info.subtitle}</p>
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* 3. SINGLE Primary Hero CTA ("Do this next!") */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#1E1914] to-[#2F241B] text-white shadow-xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[11px] font-bold uppercase tracking-wider border border-orange-400/30">
            <Sparkles className="w-3 h-3" />
            Langkah Berikutnya • {activeGoal.title}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold leading-snug">
            {activeGoal.startLabel}
          </h2>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {activeGoal.subtitle}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              {streakCurrent} hari streak (rekor {streakLongest})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {completedCount}/{stats.lessons} materi ({overallPercent}%)
            </span>
          </div>
        </div>

        <Link
          href={activeGoal.startHref}
          className="px-6 py-3.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-glow transition whitespace-nowrap self-start md:self-auto"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Mulai Sekarang</span>
        </Link>
      </div>

      {/* 3b. Daily 1-Minute Challenge (auto-queues mistakes to FSRS Review) */}
      <DailyChallengeCard />

      {/* 4. Simple 3-Step Daily Routine Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          href="/tracks"
          className="p-4 rounded-2xl bg-surface-50 border border-line hover:border-orange-400 transition group flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
            1
          </div>
          <div>
            <div className="text-sm font-bold text-ink-900 group-hover:text-orange-600 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Pahami Materi
            </div>
            <p className="text-xs text-ink-500 mt-0.5">Baca 1 pelajaran singkat (±15–20 menit).</p>
          </div>
        </Link>

        <Link
          href="/practice"
          className="p-4 rounded-2xl bg-surface-50 border border-line hover:border-orange-400 transition group flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
            2
          </div>
          <div>
            <div className="text-sm font-bold text-ink-900 group-hover:text-orange-600 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> Praktik Kode
            </div>
            <p className="text-xs text-ink-500 mt-0.5">{stats.dsa} latihan pola langsung di browser.</p>
          </div>
        </Link>

        <Link
          href="/review"
          className="p-4 rounded-2xl bg-surface-50 border border-line hover:border-orange-400 transition group flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
            3
          </div>
          <div>
            <div className="text-sm font-bold text-ink-900 group-hover:text-orange-600 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> Review Harian
            </div>
            <p className="text-xs text-ink-500 mt-0.5">
              {dueReviewCount > 0 ? `${dueReviewCount} kartu siap diulang.` : "Ulangi konsep agar tidak lupa."}
            </p>
          </div>
        </Link>
      </div>

      {/* 5. ONLY 3 Focused Tracks for the Chosen Goal */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink-900">
            Jalur Fokus Kamu (3 Track Rekomendasi)
          </h3>
          <Link
            href="/tracks"
            className="text-xs font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
          >
            <span>Lihat semua {stats.tracks} track</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {focusedTracks.map((trk) => (
            <Link
              key={trk.id}
              href={`/tracks/${trk.slug}`}
              className="p-4 rounded-2xl bg-white border border-line hover:border-orange-400 hover:shadow-card transition flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] p-1.5 flex items-center justify-center flex-shrink-0">
                    <Image
                      src={trk.emblem}
                      alt={trk.title}
                      width={36}
                      height={36}
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink-900 group-hover:text-orange-600 truncate">
                      Track {trk.code}
                    </div>
                    <div className="text-[11px] text-ink-500 truncate">
                      {trk.lessonsCount} lesson • {trk.exercisesCount} soal
                    </div>
                  </div>
                </div>
                <ProgressRing percent={trk.progressPercent} size={46} strokeWidth={5} />
              </div>
              <div className="space-y-1">
                <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: `${trk.progressPercent}%` }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 6. Compact 7×5 Habit Heatmap (DESIGN.md §8 & §10.3) */}
      <div className="p-5 rounded-2xl bg-surface-50 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1 max-w-xs">
          <div className="text-sm font-bold text-ink-900 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Konsistensi Belajar (35 Hari)</span>
          </div>
          <p className="text-xs text-ink-500 leading-relaxed">
            Streak saat ini <strong>{streakCurrent} hari</strong> (rekor {streakLongest} hari). Cukup 1 sesi kecil per hari untuk menjaga ritme.
          </p>
          <Link href="/progress" className="inline-block text-xs font-semibold text-orange-600 hover:underline pt-1">
            Lihat radar kelemahan & statistik →
          </Link>
        </div>
        <div className="w-full sm:w-64 flex-shrink-0">
          <ActivityHeatmap
            activityDates={recentSubmissions.map((s) => s.created_at)}
            streakDays={streakCurrent}
          />
        </div>
      </div>
    </div>
  );
}
