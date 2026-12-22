"use client";

import React from "react";
import Link from "next/link";
import { TrendingUp, Clock, CheckCircle2, ShieldCheck, Target, Flame } from "lucide-react";
import type { CatalogTrackSummary } from "@/lib/content-store";
import { ActivityHeatmap, WeaknessRadar, ProgressRing } from "@/components/viz/LearningCharts";

interface ProgressViewProps {
  tracks: CatalogTrackSummary[];
  completedLessons: number;
  totalLessons: number;
  dueReviewCount: number;
  totalReviewCards: number;
  streakCurrent: number;
  streakLongest: number;
  interviewSessions: Array<{
    id: number;
    kind: string;
    title: string;
    started_at: string;
    outcome: any;
  }>;
  sdAttempts: Array<{
    id: number;
    scenario_id: string;
    score: number | null;
    created_at: string;
  }>;
}

export function ProgressView({
  tracks,
  completedLessons,
  totalLessons,
  dueReviewCount,
  totalReviewCards,
  streakCurrent,
  streakLongest,
  interviewSessions,
  sdAttempts,
}: ProgressViewProps) {
  const avgSdScore =
    sdAttempts.length > 0
      ? Math.round(sdAttempts.reduce((acc, a) => acc + (a.score || 0), 0) / sdAttempts.length)
      : 0;

  const metrics = [
    { label: "Lesson Selesai", value: `${completedLessons}/${totalLessons}`, sub: `${totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0}% kurikulum`, icon: CheckCircle2 },
    { label: "Streak Harian", value: `${streakCurrent} Hari`, sub: `Rekor: ${streakLongest} hari`, icon: Flame },
    { label: "Rata-rata Skor SD", value: sdAttempts.length > 0 ? `${avgSdScore}%` : "—", sub: `${sdAttempts.length} simulasi tersimpan`, icon: Target },
    { label: "Kartu FSRS", value: `${totalReviewCards}`, sub: `${dueReviewCount} jatuh tempo`, icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-line">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">
          Statistik Progres & Analisis Performa
        </h1>
        <p className="text-xs sm:text-sm text-ink-500 mt-1">
          Data nyata dari aktivitas belajarmu: lesson selesai, percobaan simulator, sesi interview, dan kartu FSRS.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="p-4 rounded-card bg-surface-50 border border-line shadow-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-ink-500">{m.label}</span>
                <Icon className="w-4 h-4 text-orange-500" />
              </div>
              <div className="text-2xl font-bold font-mono text-ink-900">{m.value}</div>
              <div className="text-[11px] text-ink-600 font-medium">{m.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Radar Kelemahan & Heatmap Kebiasaan (DESIGN.md §8 & PRD FR-45) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h2 className="text-sm font-bold text-ink-900">Radar Penguasaan Track</h2>
            <span className="text-[11px] text-ink-500">Top 6 Track</span>
          </div>
          <WeaknessRadar
            items={tracks.slice(0, 6).map((t) => ({
              label: t.code.length > 6 ? t.code.slice(0, 6) : t.code,
              value: t.progressPercent,
            }))}
          />
        </div>

        <div className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h2 className="text-sm font-bold text-ink-900">Heatmap Kebiasaan (7×5)</h2>
            <ProgressRing
              percent={totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0}
              size={44}
              strokeWidth={5}
            />
          </div>
          <ActivityHeatmap
            activityDates={[
              ...interviewSessions.map((s) => s.started_at),
              ...sdAttempts.map((a) => a.created_at),
            ]}
            streakDays={streakCurrent}
          />
        </div>
      </div>

      {/* Per-Track Mastery */}
      <div className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            <h2 className="text-sm font-bold text-ink-900">Progres per Track</h2>
          </div>
          <span className="text-xs text-ink-500">{tracks.length} Track</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tracks.map((t) => (
            <Link
              key={t.id}
              href={`/tracks/${t.slug}`}
              className="p-3 bg-white rounded-xl border border-line hover:border-orange-400 transition space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold gap-2">
                <span className="text-ink-900 truncate">{t.title}</span>
                <span className="font-mono text-orange-600">{t.progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-200 overflow-hidden">
                <div className="h-full rounded-full bg-orange-500" style={{ width: `${t.progressPercent}%` }} />
              </div>
              <div className="text-[11px] text-ink-500">
                {t.lessonsCount} Lesson • {t.exercisesCount} Soal
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Real History: Interview & System Design */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <h2 className="text-sm font-bold text-ink-900">Riwayat Interview</h2>
            </div>
            <Link href="/interview" className="text-xs font-semibold text-orange-600 hover:underline">
              Mulai Baru →
            </Link>
          </div>
          {interviewSessions.length === 0 ? (
            <p className="text-xs text-ink-500 py-4 text-center">
              Belum ada sesi interview tersimpan.
            </p>
          ) : (
            <div className="space-y-2">
              {interviewSessions.map((ses) => (
                <div key={ses.id} className="p-3 rounded-xl bg-white border border-line text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-ink-900 truncate">{ses.title}</div>
                    <div className="text-[11px] text-ink-500">
                      {ses.kind} • {new Date(ses.started_at).toLocaleDateString("id-ID")}
                    </div>
                  </div>
                  {ses.outcome?.score && (
                    <span className="font-mono font-bold text-orange-600 px-2 py-0.5 rounded bg-orange-50">
                      {ses.outcome.score}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-orange-500" />
              <h2 className="text-sm font-bold text-ink-900">Percobaan Simulator SD</h2>
            </div>
            <Link href="/system-design" className="text-xs font-semibold text-orange-600 hover:underline">
              Buka Kanvas →
            </Link>
          </div>
          {sdAttempts.length === 0 ? (
            <p className="text-xs text-ink-500 py-4 text-center">
              Belum ada percobaan simulator tersimpan.
            </p>
          ) : (
            <div className="space-y-2">
              {sdAttempts.map((att) => (
                <div key={att.id} className="p-3 rounded-xl bg-white border border-line text-xs flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-ink-900 font-mono">{att.scenario_id}</div>
                    <div className="text-[11px] text-ink-500">
                      {new Date(att.created_at).toLocaleDateString("id-ID")}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-orange-600 px-2 py-0.5 rounded bg-orange-50">
                    {att.score ?? 0}/100
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
