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
} from "lucide-react";
import { InteractiveMemoryVisualizer } from "./InteractiveMemoryVisualizer";
import { MarkdownContent } from "./MarkdownContent";
import { ExerciseRunner } from "./ExerciseRunner";
import { cn } from "@/lib/utils";
import { matchGlossaryForTags } from "@/lib/glossary";
import type { RawExercise, RawLesson } from "@/lib/content-store";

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
}: LessonWorkspaceProps) {
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [activeHintLevel, setActiveHintLevel] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState(initialCompleted);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  const [notesText, setNotesText] = useState(initialNotes);
  const [noteSavedMsg, setNoteSavedMsg] = useState("");
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  const activeExercise = exercises[activeExerciseIdx] || null;
  const glossaryItems = matchGlossaryForTags(lesson.tags, `${lesson.title} ${markdownBody}`);

  // Restore local draft notes if user isn't signed in
  useEffect(() => {
    setActiveExerciseIdx(0);
    setActiveHintLevel(null);
    if (!initialNotes && typeof window !== "undefined") {
      const localNote = window.localStorage.getItem(`archforge_note_${lesson.id}`);
      if (localNote) setNotesText(localNote);
    } else {
      setNotesText(initialNotes);
    }
  }, [lesson.id, initialNotes]);

  const markProgress = async (status: "started" | "completed") => {
    setIsSavingProgress(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          status,
          notes: notesText || undefined,
        }),
      });
      if (res.ok && status === "completed") {
        setIsCompleted(true);
      } else if (status === "completed") {
        // Still reflect locally so learners browsing without login feel progress
        setIsCompleted(true);
      }
    } catch {
      if (status === "completed") setIsCompleted(true);
    } finally {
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
      // keep local copy
    }
    setNoteSavedMsg("Catatan tersimpan!");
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

  const hints = activeExercise?.hints || [];

  return (
    <div className="space-y-6">
      {/* 0. TOP BAR: Lesson Metadata & Visualizer Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/tracks/${track.slug}`}
            className="px-3 py-1 rounded-full bg-ink-900 text-white text-xs font-semibold hover:bg-orange-600 transition"
          >
            {track.title}
          </Link>
          <span className="px-2.5 py-1 rounded-full bg-surface-100 text-ink-700 text-xs font-medium border border-line">
            {module.title}
          </span>
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-[11px] font-bold border",
              lesson.tier === 1
                ? "bg-green-50 text-green-700 border-green-200"
                : lesson.tier === 2
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : lesson.tier === 3
                ? "bg-orange-50 text-orange-700 border-orange-200"
                : "bg-purple-50 text-purple-700 border-purple-200"
            )}
          >
            {tierLabel}
          </span>
          {isCompleted && (
            <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-700 text-xs font-bold border border-green-500/25 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-500">
          <Clock className="w-3.5 h-3.5 text-orange-500" />
          <span>±{lesson.estMinutes} menit</span>
          <span>•</span>
          <span className="font-mono text-orange-600 font-bold">+{lesson.xp} XP</span>
          <button
            type="button"
            onClick={() => setShowVisualizer((v) => !v)}
            className={cn(
              "ml-2 px-3 py-1 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1 transition",
              showVisualizer
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-ink-700 border-line hover:border-orange-400"
            )}
          >
            <Layers className="w-3 h-3" />
            <span>{showVisualizer ? "Tutup Visualisasi" : "Visualisator Memori"}</span>
          </button>
        </div>
      </div>

      {/* Optional Interactive Memory Visualizer */}
      {showVisualizer && (
        <section>
          <InteractiveMemoryVisualizer />
        </section>
      )}

      {/* 1. MAIN SPLIT: Theory & Exercises (8 cols) + Hints/Playlist/Notes (4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Title & Prerequisites */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 leading-snug">
              {lesson.title}
            </h1>

            {prereqLessons.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                <span className="font-semibold text-ink-700">Sebaiknya pahami dulu:</span>
                {prereqLessons.map((p) => (
                  <Link
                    key={p.id}
                    href={p.href}
                    className="px-2.5 py-0.5 rounded-full bg-surface-100 hover:bg-orange-50 border border-line hover:border-orange-300 text-ink-700 hover:text-orange-700 transition"
                  >
                    {p.title}
                  </Link>
                ))}
              </div>
            )}

            {/* Learning Objectives Card */}
            {lesson.objectives.length > 0 && (
              <div className="p-4 rounded-2xl bg-surface-50 border border-line space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-orange-500" />
                  <span>Yang Akan Kamu Kuasai</span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-ink-700">
                  {lesson.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* FULL MARKDOWN LESSON CONTENT (no 300-char slicing!) */}
          <article className="p-5 sm:p-6 rounded-2xl bg-white border border-line shadow-xs">
            <MarkdownContent content={markdownBody} />
          </article>

          {/* Beginner Glossary Drawer */}
          {glossaryItems.length > 0 && (
            <div className="p-4 rounded-2xl bg-surface-50 border border-line space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-orange-500" />
                <span>Glosarium Ramah Pemula (Istilah Inggris → Arti)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {glossaryItems.map((item) => (
                  <div key={item.term} className="p-2.5 rounded-xl bg-white border border-line text-xs">
                    <div className="font-mono font-bold text-orange-600 uppercase text-[11px]">
                      {item.term}
                    </div>
                    <p className="text-ink-600 mt-0.5 leading-relaxed">{item.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INTERACTIVE EXERCISES SECTION */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-ink-900 flex items-center gap-2">
                <Code2 className="w-5 h-5 text-orange-500" />
                <span>Latihan Praktik ({exercises.length} Soal)</span>
              </h2>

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
                          "px-3 py-1 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1",
                          activeExerciseIdx === idx
                            ? "bg-ink-900 text-white border-ink-900"
                            : done
                            ? "bg-green-50 text-green-700 border-green-300"
                            : "bg-surface-100 text-ink-700 border-line hover:bg-surface-200"
                        )}
                      >
                        {done && <CheckCircle2 className="w-3 h-3" />}
                        <span>Soal {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {activeExercise ? (
              <ExerciseRunner
                exercise={activeExercise}
                onComplete={handleExerciseComplete}
                onHintRequest={() => setActiveHintLevel(1)}
              />
            ) : (
              <div className="p-4 rounded-xl bg-surface-50 border border-line text-xs text-ink-500">
                Belum ada latihan otomatis untuk materi ini.
              </div>
            )}
          </div>

          {/* Complete & Next Lesson Navigation Bar */}
          <div className="p-4 rounded-2xl bg-surface-50 border border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {prevLesson && (
                <Link
                  href={prevLesson.href}
                  className="px-4 py-2 rounded-full bg-white border border-line hover:border-orange-400 text-xs font-semibold text-ink-700 inline-flex items-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sebelumnya</span>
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
                  : "bg-ink-900 hover:bg-black text-white shadow-sm"
              )}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? "Materi Selesai ✓" : "Tandai Materi Selesai"}</span>
            </button>

            <div>
              {nextLesson ? (
                <Link
                  href={nextLesson.href}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-glow transition"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  href={`/tracks/${track.slug}`}
                  className="px-4 py-2 rounded-full bg-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>Kembali ke Track</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols): Progressive Hints, Module Playlist, Notes */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          {/* A. Progressive Hints Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E7803D] via-[#F28A3E] to-[#EEA66A] text-white shadow-glow space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-sm">Petunjuk Bertingkat</span>
              </div>
              <span className="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">
                Soal {activeExerciseIdx + 1}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveHintLevel(activeHintLevel === lvl ? null : lvl)}
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition border shadow-sm",
                    activeHintLevel === lvl
                      ? "bg-white text-orange-600 border-white scale-105"
                      : "bg-white/20 hover:bg-white/30 text-white border-white/20"
                  )}
                >
                  H{lvl}
                </button>
              ))}
              {(activeExercise?.solution || activeExercise?.explanation) && (
                <button
                  type="button"
                  onClick={() => setActiveHintLevel(activeHintLevel === 4 ? null : 4)}
                  className={cn(
                    "px-3 h-9 rounded-full flex items-center justify-center font-semibold text-xs transition border shadow-sm",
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
              <div className="p-3 rounded-xl bg-black/25 border border-white/20 text-xs leading-relaxed text-white/95 space-y-1.5">
                {activeHintLevel <= 3 && (
                  <div>
                    <strong>Hint {activeHintLevel}:</strong>{" "}
                    {hints[activeHintLevel - 1] ||
                      (activeHintLevel === 1
                        ? "Pecah masalah jadi langkah kecil dan baca kembali bagian 'Konsep Kunci'."
                        : activeHintLevel === 2
                        ? "Perhatikan tipe data input/output dan kasus tepi (input kosong/0/null)."
                        : activeExercise?.explanation || "Coba bandingkan opsi satu per satu dengan prinsip di materi.")}
                  </div>
                )}
                {activeHintLevel === 4 && (
                  <div className="space-y-1.5">
                    <strong>Solusi & Penjelasan:</strong>
                    {activeExercise?.solution && (
                      <pre className="font-mono text-[11px] p-2 bg-black/40 rounded overflow-x-auto text-white/90">
                        {activeExercise.solution}
                      </pre>
                    )}
                    {activeExercise?.answer && !activeExercise.solution && (
                      <div className="font-semibold">
                        Jawaban benar: {activeExercise.answer.toUpperCase()}
                      </div>
                    )}
                    {activeExercise?.explanation && (
                      <p className="text-white/90">{activeExercise.explanation}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* B. Module Lessons Playlist */}
          <div className="bg-white rounded-2xl border border-line p-3.5 space-y-3 shadow-card">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <span className="font-bold text-xs uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-orange-500" />
                <span>Daftar Materi Modul</span>
              </span>
              <span className="text-[11px] text-ink-500 font-medium">
                {module.lessons.length} Lesson
              </span>
            </div>

            <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
              {module.lessons.map((item, idx) => {
                const isActive = item.id === lesson.id;
                return (
                  <Link
                    key={item.id}
                    href={`/learn/${track.slug}/${module.id}/${item.id}`}
                    className={cn(
                      "block p-2.5 rounded-xl transition border text-xs",
                      isActive
                        ? "border-orange-500 bg-orange-50/40"
                        : "border-line hover:border-line-strong hover:bg-surface-50"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink-900 truncate flex items-center gap-1.5">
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
                        <span>Sedang Dibuka</span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* C. Persistent Personal Notes */}
          <form
            onSubmit={handleSaveNotes}
            className="bg-white rounded-2xl border border-line p-3.5 space-y-2.5 shadow-card"
          >
            <div className="flex items-center justify-between pb-1.5 border-b border-line">
              <span className="font-bold text-xs uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-orange-500" />
                <span>Catatan Pribadi</span>
              </span>
              {noteSavedMsg && (
                <span className="text-[11px] font-semibold text-green-600">{noteSavedMsg}</span>
              )}
            </div>

            <textarea
              rows={4}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Tulis rangkuman dengan bahasamu sendiri agar lebih mudah diingat..."
              className="w-full p-2.5 rounded-xl bg-surface-50 border border-line text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-orange-500 leading-relaxed"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Send className="w-3 h-3" />
              <span>Simpan Catatan</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
