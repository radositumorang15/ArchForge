import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrackDetailFromDb } from "@/lib/content-db";
import { getSession } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";
import { RUST_LEVELS, type RustProjectSpec } from "@/data/rust-course";
import { RustExtrasPanel } from "@/components/rust/RustCourseView";
import { CyberExtrasPanel } from "@/components/cyber/CyberExtrasPanel";
import { Play, CheckCircle2, BookOpen, ArrowRight, Target, FolderGit2, Wrench } from "lucide-react";

interface TrackDetailPageProps {
  params: Promise<{ track: string }>;
}

// Pemetaan tunggal Level 0–10 Rust langsung masuk ke dalam 6 modul Track B (b1..b6)
const RUST_MODULE_LEVEL_MAP: Record<string, { levels: number[]; badge: string }> = {
  "b1-dasar": { levels: [0, 1], badge: "Level 0–1 • 1 minggu" },
  "b2-inti-rust": { levels: [2, 3], badge: "Level 2–3 • 3 minggu" },
  "b3-abstraksi": { levels: [4, 5], badge: "Level 4–5 • 4 minggu" },
  "b4-keandalan": { levels: [], badge: "Level 3 & 10 (Testing/Profiling)" },
  "b5-konkurensi": { levels: [6, 7], badge: "Level 6–7 • 4 minggu" },
  "b6-sistem-web": { levels: [8, 9, 10], badge: "Level 8–10 • 8 minggu" },
};

function getRustProjectsForModule(moduleId: string): RustProjectSpec[] {
  const mapping = RUST_MODULE_LEVEL_MAP[moduleId];
  if (!mapping || mapping.levels.length === 0) return [];
  return RUST_LEVELS.filter((l) => mapping.levels.includes(l.level)).flatMap((l) => l.projects);
}

export default async function TrackDetailPage({ params }: TrackDetailPageProps) {
  const { track: trackSlug } = await params;

  const session = await getSession();
  const progress = await getUserLessonProgress(session?.profileId);

  const track = await getTrackDetailFromDb(trackSlug, progress.completedLessonIds);
  if (!track) {
    notFound();
  }

  return (
    <div className="space-y-6">
        {/* Track Hero Banner */}
        <div className="p-6 rounded-card bg-surface-50 border border-line flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-2.5 border border-white/10 shadow-lg flex-shrink-0">
              <Image
                src={track.emblem}
                alt={track.title}
                width={64}
                height={64}
                className="object-contain drop-shadow"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold uppercase tracking-wider">
                  {track.category}
                </span>
                <span className="text-xs text-ink-500">• {track.levelRange}</span>
                <span className="text-xs text-ink-500">
                  • {track.modulesCount} Modul • {track.lessonsCount} Lesson • {track.exercisesCount} Soal
                </span>
              </div>
              <h1 className="text-2xl font-bold text-ink-900 mt-1">{track.title}</h1>
              <p className="text-xs text-ink-600 mt-1 max-w-2xl leading-relaxed">{track.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 self-end md:self-auto">
            <div className="text-right">
              <div className="text-xs text-ink-500">Progres Kamu</div>
              <div className="text-xl font-bold font-mono text-orange-600">
                {track.progressPercent}%
              </div>
              <div className="text-[11px] text-ink-400">
                {track.completedLessonsCount}/{track.lessonsCount} lesson
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Projects for this Track */}
        {track.projects.length > 0 && (
          <div className="p-5 rounded-card bg-surface-50 border border-line space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-ink-900 text-sm">
                  Proyek Portofolio Track Ini ({track.projects.length})
                </h3>
              </div>
              <Link href="/projects" className="text-xs font-semibold text-orange-600 hover:underline">
                Kelola & Kumpulkan →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {track.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl bg-white border border-line space-y-1.5"
                >
                  <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-700 text-[10px] font-bold uppercase">
                    Tier {proj.tier} • ±{proj.estHours} jam
                  </span>
                  <h4 className="font-bold text-ink-900 text-xs sm:text-sm">{proj.title}</h4>
                  <p className="text-[11px] text-ink-500 line-clamp-2 leading-relaxed">
                    {proj.brief}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SINGLE UNIFIED Modules Syllabus */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-orange-500" />
              <span>Silabus & Modul ({track.modules.length} Modul)</span>
            </h2>
          </div>

          <div className="space-y-4">
            {track.modules.map((mod, modIdx) => {
              const rustMeta = track.id === "rust" ? RUST_MODULE_LEVEL_MAP[mod.id] : undefined;
              const moduleProjects = track.id === "rust" ? getRustProjectsForModule(mod.id) : [];

              return (
                <div
                  key={mod.id}
                  className="p-4 sm:p-5 rounded-2xl bg-surface-50 border border-line space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-surface-200 text-ink-700 text-xs font-mono font-bold">
                        M{modIdx + 1}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-ink-900">{mod.title}</h3>
                      {rustMeta && (
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-700 text-[10px] font-bold border border-orange-500/20">
                          {rustMeta.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-ink-500">{mod.lessons.length} Lesson</span>
                  </div>

                  {mod.goal && (
                    <p className="text-xs text-ink-600 flex items-start gap-1.5">
                      <Target className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span>{mod.goal}</span>
                    </p>
                  )}

                  {/* Lessons inside this module */}
                  <div className="space-y-2 pt-1">
                    {mod.lessons.map((lsn) => (
                      <Link
                        key={lsn.id}
                        href={`/learn/${track.slug}/${mod.id}/${lsn.id}`}
                        className="p-3 rounded-lg bg-white border border-line hover:border-orange-500/50 hover:shadow-sm flex items-center justify-between gap-3 transition group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                            {lsn.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                            ) : (
                              <Play className="w-3 h-3 fill-current ml-0.5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-ink-900 truncate group-hover:text-orange-600 transition">
                              {lsn.title}
                            </div>
                            <div className="text-[11px] text-ink-500 flex flex-wrap items-center gap-1.5">
                              <span>{lsn.estMinutes}m</span>
                              <span>•</span>
                              <span className="capitalize">
                                {lsn.tier === 1 ? "Pemula" : lsn.tier === 2 ? "Menengah" : lsn.tier === 3 ? "Lanjut" : "Expert"}
                              </span>
                              <span>•</span>
                              <span>{lsn.exerciseCount} soal</span>
                            </div>
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-ink-400 group-hover:text-orange-500 transition-transform group-hover:translate-x-0.5 flex-shrink-0" />
                      </Link>
                    ))}
                  </div>

                  {/* Unified Project-Based Milestones RIGHT INSIDE this module */}
                  {moduleProjects.length > 0 && (
                    <div className="pt-2 border-t border-line/80 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-ink-600 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-orange-500" />
                        <span>Project Praktik Modul Ini ({moduleProjects.length})</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {moduleProjects.map((proj) => (
                          <details
                            key={proj.id}
                            className="p-3 rounded-xl bg-white border border-line open:border-orange-400 transition group"
                          >
                            <summary className="cursor-pointer text-xs font-bold text-ink-900 flex items-center justify-between gap-2 list-none">
                              <span>{proj.title}</span>
                              <span className="text-[10px] font-normal text-orange-600 whitespace-nowrap">
                                Detail ▾
                              </span>
                            </summary>
                            <div className="mt-2.5 pt-2 border-t border-line/60 space-y-2 text-[11px] text-ink-700">
                              <p className="leading-relaxed">{proj.summary}</p>
                              {proj.command && (
                                <pre className="p-2 rounded bg-[#141210] text-emerald-300 font-mono text-[10.5px] overflow-x-auto">
                                  {proj.command}
                                </pre>
                              )}
                              {proj.folderTree && (
                                <pre className="p-2 rounded bg-[#141210] text-white/85 font-mono text-[10.5px] overflow-x-auto">
                                  {proj.folderTree}
                                </pre>
                              )}
                              <ol className="list-decimal pl-4 space-y-0.5">
                                {proj.milestones.map((m, i) => (
                                  <li key={i}>{m}</li>
                                ))}
                              </ol>
                              <div className="p-2 rounded bg-green-50 border border-green-200 text-green-900">
                                <strong>Lulus jika:</strong> {proj.passCriteria}
                              </div>
                            </div>
                          </details>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Non-duplicate Track B Extras: Capstones, 24-Week Schedule, Resources & Expert Checklist */}
        {track.id === "rust" && (
          <div className="pt-4 border-t border-line space-y-3">
            <h2 className="text-base font-bold text-ink-900">
              Capstone, Jadwal 24 Minggu, Sumber Resmi & Checklist Expert
            </h2>
            <RustExtrasPanel />
          </div>
        )}

        {/* Track K Extras: Live labs, real-time projects, 11 server labs, field map, roadmap */}
        {track.id === "cyber-security" && (
          <div className="pt-4 border-t border-line space-y-3">
            <h2 className="text-base font-bold text-ink-900">
              Lab Langsung, Proyek Real-Time, Pertahanan Server & Peta Karier
            </h2>
            <CyberExtrasPanel />
          </div>
        )}
      </div>
  );
}
