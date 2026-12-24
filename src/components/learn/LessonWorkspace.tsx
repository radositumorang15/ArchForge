"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Play,
  BookOpen,
  Code2,
  Layers,
  Send,
  FileText,
  Clock,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { InteractiveMemoryVisualizer } from "./InteractiveMemoryVisualizer";
import { InteractiveLessonLab } from "@/components/interactive/InteractiveLessonLab";
import { MarkdownContent } from "./MarkdownContent";
import { ExerciseRunner } from "./ExerciseRunner";
import { cn } from "@/lib/utils";
import { matchGlossaryForTags } from "@/lib/glossary";
import type { RawExercise, RawLesson } from "@/lib/content-store";
import type { LessonInteractiveConfig } from "@/types/interactive";

interface LessonWorkspaceProps {
  track: {
    id: string;
    slug: string;
    title: string;
    levelRange: string;
  };
  module: {
    id: string;
    title: string;
    lessons: Array<{
      id: string;
      title: string;
      estMinutes: number;
      completed?: boolean;
    }>;
  };
  lesson: RawLesson;
  markdownBody: string;
  exercises: RawExercise[];
  prereqLessons: Array<{ id: string; title: string; href: string }>;
  prevLesson: { id: string; title: string; href: string } | null;
  nextLesson: { id: string; title: string; href: string } | null;
  initialCompleted?: boolean;
  initialNotes?: string;
  interactiveConfig?: LessonInteractiveConfig | null;
}

export function LessonWorkspace({
  track,
  module,
  lesson,
  markdownBody,
  exercises,
  prereqLessons,
  prevLesson,
  nextLesson,
  initialCompleted = false,
  initialNotes = "",
  interactiveConfig = null,
}: LessonWorkspaceProps) {
  const [step, setStep] = useState<"learn" | "practice">("learn");
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [activeHintLevel, setActiveHintLevel] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState(initialCompleted);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  const [notesText, setNotesText] = useState(initialNotes);
  const [noteSavedMsg, setNoteSavedMsg] = useState("");
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  const activeExercise = exercises[activeExerciseIdx] || null;
  const glossaryItems = matchGlossaryForTags(lesson.tags, `${lesson.title} ${markdownBody}`);
  const hints = activeExercise?.hints || [];

  useEffect(() => {
    setStep("learn");
    setActiveExerciseIdx(0);
    setActiveHintLevel(null);
    if (typeof window !== "undefined") {
      try {
        const key = "archforge_recent_lessons_v1";
        const prev = JSON.parse(window.localStorage.getItem(key) || "[]") as Array<{
          id: string;
          title: string;
          href: string;
        }>;
        const href = `/learn/${track.slug}/${module.id}/${lesson.id}`;
        const next = [{ id: lesson.id, title: lesson.title, href }, ...prev.filter((x) => x.id !== lesson.id)].slice(0, 3);
        window.localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("archforge:recent-changed", { detail: next }));
      } catch {
        // ignore storage errors
      }
    }
    if (!initialNotes && typeof window !== "undefined") {
      const localNote = window.localStorage.getItem(`archforge_note_${lesson.id}`);
      if (localNote) setNotesText(localNote);
    } else {
      setNotesText(initialNotes);
    }
  }, [lesson.id, lesson.title, module.id, track.slug, initialNotes]);

  const markProgress = async (status: "started" | "completed") => {
    setIsSavingProgress(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          status,
          notes: notesText || undefined,
        }),
      });
    } catch {
      // keep optimistic UI
    } finally {
      if (status === "completed") setIsCompleted(true);
      setIsSavingProgress(false);
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.localStorage.setItem(`archforge_note_${lesson.id}`, notesText);
    }
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          status: isCompleted ? "completed" : "started",
          notes: notesText,
        }),
      });
    } catch {
      // local copy saved
    }
    setNoteSavedMsg("Tersimpan!");
    setTimeout(() => setNoteSavedMsg(""), 2000);
  };

  const handleExerciseComplete = (exId: string, passed: boolean) => {
    if (!passed) return;
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      next.add(exId);
      if (next.size >= exercises.length && !isCompleted) {
        markProgress("completed");
      }
      return next;
    });
  };

  const tierLabel =
    lesson.tier === 1
      ? "Pemula"
      : lesson.tier === 2
      ? "Menengah"
      : lesson.tier === 3
      ? "Lanjut"
      : "Expert";

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* 1. CLEAN 2-STEP HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <div className="inline-flex items-center p-1 rounded-full bg-surface-100 border border-line">
          <button
            type="button"
            onClick={() => setStep("learn")}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition",
              step === "learn"
                ? "bg-white text-ink-900 shadow-sm"
                : "text-ink-500 hover:text-ink-900"
            )}
          >
            <BookOpen className="w-3.5 h-3.5 text-orange-500" />
            <span>1. Pahami Materi</span>
          </button>
          <button
            type="button"
            onClick={() => setStep("practice")}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition",
              step === "practice"
                ? "bg-white text-ink-900 shadow-sm"
                : "text-ink-500 hover:text-ink-900"
            )}
          >
            <Code2 className="w-3.5 h-3.5 text-orange-500" />
            <span>
              2. Kerjakan Latihan ({completedExercises.size}/{exercises.length})
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          <span
            className={cn(
              "px-2.5 py-0.5 rounded-full text-[11px] font-bold border",
              lesson.tier === 1
                ? "bg-green-50 text-green-700 border-green-200"
                : lesson.tier === 2
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-orange-50 text-orange-700 border-orange-200"
            )}
          >
            {tierLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-orange-500" /> ±{lesson.estMinutes} mnt
          </span>
          {isCompleted && (
            <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 font-bold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
            </span>
          )}
        </div>
      </div>

      {/* 2. BODY SPLIT: Focused Main Column (8 cols) + Calm Sidebar (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div key={step} className="xl:col-span-8 min-w-0 space-y-5 af-step-enter">
          {step === "learn" ? (
            /* === STEP 1: CALM, FOCUSED READING VIEW === */
            <>
              <div className="space-y-3">
                <Link
                  href={`/tracks/${track.slug}`}
                  className="text-xs font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{track.title}</span>
                </Link>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 leading-snug">
                  {lesson.title}
                </h1>
                {prereqLessons.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                    <span>Prasyarat:</span>
                    {prereqLessons.map((p) => (
                      <Link
                        key={p.id}
                        href={p.href}
                        className="px-2.5 py-0.5 rounded-full bg-surface-100 hover:bg-orange-50 border border-line text-ink-700"
                      >
                        {p.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Objectives */}
              <div className="p-4 rounded-2xl bg-surface-50 border border-line space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-ink-600 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-orange-500" />
                  <span>Target Singkat</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-[13px] text-ink-700">
                  {lesson.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Visual Lab (Fitur Seru ArchForge — langsung siap dimainkan!) */}
              {interactiveConfig && <InteractiveLessonLab config={interactiveConfig} />}

              {/* Full Reading Article */}
              <article className="p-5 sm:p-7 rounded-2xl bg-white border border-line shadow-xs max-w-3xl">
                <MarkdownContent content={markdownBody} />
              </article>

              {/* Optional Collapsible Extras (so the page stays clean!) */}
              <div className="flex flex-wrap gap-2">
                {!interactiveConfig && (
                  <button
                    type="button"
                    onClick={() => setShowVisualizer((v) => !v)}
                    className={cn(
                      "px-3.5 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition",
                      showVisualizer
                        ? "bg-orange-500 text-white border-orange-500"
                        : "bg-white text-ink-700 border-line hover:border-orange-400"
                    )}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{showVisualizer ? "Tutup Visualisasi Memori" : "Coba Visualisasi Memori"}</span>
                  </button>
                )}
                {glossaryItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowGlossary((v) => !v)}
                    className={cn(
                      "px-3.5 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition",
                      showGlossary
                        ? "bg-ink-900 text-white border-ink-900"
                        : "bg-white text-ink-700 border-line hover:border-orange-400"
                    )}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Glosarium Istilah ({glossaryItems.length})</span>
                  </button>
                )}
              </div>

              {showVisualizer && <InteractiveMemoryVisualizer />}

              {showGlossary && glossaryItems.length > 0 && (
                <div className="p-4 rounded-2xl bg-surface-50 border border-line grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {glossaryItems.map((item) => (
                    <div key={item.term} className="p-2.5 rounded-xl bg-white border border-line text-xs">
                      <div className="font-mono font-bold text-orange-600 uppercase text-[11px]">
                        {item.term}
                      </div>
                      <p className="text-ink-600 mt-0.5 leading-relaxed">{item.meaning}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Big Friendly CTA to Step 2 */}
              <div className="p-5 rounded-2xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-ink-900">Sudah paham konsepnya?</div>
                  <p className="text-xs text-ink-600 mt-0.5">
                    Lanjut ke {exercises.length} latihan interaktif untuk menguji pemahamanmu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("practice");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-glow transition"
                >
                  <span>Lanjut ke Latihan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            /* === STEP 2: FOCUSED PRACTICE & QUIZ VIEW === */
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-ink-900">Latihan: {lesson.title}</h2>
                  <p className="text-xs text-ink-500">
                    Boleh salah! Setiap jawaban salah akan jadi bahan latihan di Review Harian.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("learn")}
                  className="px-3.5 py-1.5 rounded-full bg-surface-100 hover:bg-surface-200 text-xs font-semibold text-ink-700 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Baca Ulang Materi
                </button>
              </div>

              {exercises.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {exercises.map((ex, idx) => {
                    const done = completedExercises.has(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => {
                          setActiveExerciseIdx(idx);
                          setActiveHintLevel(null);
                        }}
                        className={cn(
                          "px-3.5 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition",
                          activeExerciseIdx === idx
                            ? "bg-ink-900 text-white border-ink-900"
                            : done
                            ? "bg-green-50 text-green-700 border-green-300"
                            : "bg-surface-100 text-ink-700 border-line hover:bg-surface-200"
                        )}
                      >
                        {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Soal {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeExercise ? (
                <ExerciseRunner
                  exercise={activeExercise}
                  onComplete={handleExerciseComplete}
                  onHintRequest={() => setActiveHintLevel(1)}
                />
              ) : (
                <div className="p-6 rounded-xl bg-surface-50 border border-line text-xs text-ink-500">
                  Belum ada latihan otomatis untuk materi ini.
                </div>
              )}

              {/* Bottom Finish & Next Bar */}
              <div className="p-4 rounded-2xl bg-surface-50 border border-line flex flex-wrap items-center justify-between gap-3">
                <div>
                  {prevLesson && (
                    <Link
                      href={prevLesson.href}
                      className="px-4 py-2 rounded-full bg-white border border-line hover:border-orange-400 text-xs font-semibold text-ink-700 inline-flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Materi Sebelumnya
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => markProgress("completed")}
                  disabled={isSavingProgress || isCompleted}
                  className={cn(
                    "px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-2 transition",
                    isCompleted
                      ? "bg-green-600 text-white cursor-default"
                      : "bg-ink-900 hover:bg-black text-white"
                  )}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? "Materi Selesai ✓" : "Tandai Selesai"}</span>
                </button>

                {nextLesson ? (
                  <Link
                    href={nextLesson.href}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-glow"
                  >
                    <span>Materi Berikutnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <Link
                    href={`/tracks/${track.slug}`}
                    className="px-5 py-2.5 rounded-full bg-orange-500 text-white text-xs font-bold"
                  >
                    Selesai Track →
                  </Link>
                )}
              </div>
            </>
          )}
        </div>

        {/* 3. CALM RIGHT RAIL */}
        <div className="xl:col-span-4 min-w-0 space-y-4 xl:sticky xl:top-4">
          {/* Show Hints prominently during Practice step */}
          {step === "practice" && activeExercise && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E7803D] via-[#F28A3E] to-[#EEA66A] text-white shadow-glow space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Bantuan Bertingkat
                </span>
                <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full">
                  Soal {activeExerciseIdx + 1}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setActiveHintLevel(activeHintLevel === lvl ? null : lvl)}
                    className={cn(
                      "w-9 h-9 rounded-full font-bold text-xs border transition",
                      activeHintLevel === lvl
                        ? "bg-white text-orange-600 border-white"
                        : "bg-white/20 hover:bg-white/30 text-white border-white/20"
                    )}
                  >
                    H{lvl}
                  </button>
                ))}
                {(activeExercise.solution || activeExercise.explanation) && (
                  <button
                    type="button"
                    onClick={() => setActiveHintLevel(activeHintLevel === 4 ? null : 4)}
                    className={cn(
                      "px-3 h-9 rounded-full font-semibold text-xs border transition",
                      activeHintLevel === 4
                        ? "bg-white text-orange-600 border-white"
                        : "bg-white/20 hover:bg-white/30 text-white border-white/20"
                    )}
                  >
                    Solusi
                  </button>
                )}
              </div>
              {activeHintLevel !== null && (
                <div className="p-3 rounded-xl bg-black/25 border border-white/20 text-xs leading-relaxed space-y-1.5">
                  {activeHintLevel <= 3 ? (
                    <p>
                      <strong>Hint {activeHintLevel}:</strong>{" "}
                      {hints[activeHintLevel - 1] ||
                        (activeHintLevel === 1
                          ? "Pecah soal menjadi langkah kecil dan cek ulang bagian materi."
                          : activeHintLevel === 2
                          ? "Perhatikan tipe data input/output dan kasus tepi (kosong/0/null)."
                          : activeExercise.explanation || "Bandingkan tiap pilihan dengan konsep inti.")}
                    </p>
                  ) : (
                    <>
                      <strong>Solusi & Penjelasan:</strong>
                      {activeExercise.solution && (
                        <pre className="font-mono text-[11px] p-2 bg-black/40 rounded overflow-x-auto">
                          {activeExercise.solution}
                        </pre>
                      )}
                      {activeExercise.answer && !activeExercise.solution && (
                        <div className="font-semibold">
                          Jawaban: {activeExercise.answer.toUpperCase()}
                        </div>
                      )}
                      {activeExercise.explanation && <p>{activeExercise.explanation}</p>}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Module Playlist */}
          <div className="bg-white rounded-2xl border border-line p-3.5 space-y-2.5 shadow-card">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <span className="font-bold text-xs uppercase tracking-wider text-ink-700">
                Isi Modul Ini
              </span>
              <span className="text-[11px] text-ink-400">{module.lessons.length} materi</span>
            </div>

            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {module.lessons.map((item, idx) => {
                const isActive = item.id === lesson.id;
                return (
                  <Link
                    key={item.id}
                    href={`/learn/${track.slug}/${module.id}/${item.id}`}
                    className={cn(
                      "block p-2.5 rounded-xl transition border text-xs",
                      isActive
                        ? "border-orange-500 bg-orange-50/50"
                        : "border-line hover:bg-surface-50"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink-900 truncate inline-flex items-center gap-1.5">
                        {item.completed && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                        )}
                        <span className="truncate">
                          {idx + 1}. {item.title}
                        </span>
                      </span>
                      <span className="text-[10px] text-ink-400 font-mono flex-shrink-0">
                        {item.estMinutes}m
                      </span>
                    </div>
                    {isActive && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-orange-600">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        Sedang Dibuka
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Collapsible Notes Drawer */}
          <div className="bg-white rounded-2xl border border-line shadow-card overflow-hidden">
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-xs font-bold text-ink-700 hover:bg-surface-50 transition"
            >
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-orange-500" />
                Catatan Pribadi {noteSavedMsg && <span className="text-green-600 font-semibold">• {noteSavedMsg}</span>}
              </span>
              {showNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showNotes && (
              <form onSubmit={handleSaveNotes} className="p-3.5 pt-0 space-y-2">
                <textarea
                  rows={4}
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  placeholder="Catat poin penting dengan bahasamu sendiri..."
                  className="w-full p-2.5 rounded-xl bg-surface-50 border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3 h-3" /> Simpan Catatan
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
