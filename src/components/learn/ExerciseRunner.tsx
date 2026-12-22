"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Cpu,
  ArrowRight,
  Sparkles,
  Lightbulb,
} from "lucide-react";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import type { RawExercise } from "@/lib/content-store";

const CodePlayground = dynamic(
  () => import("./CodePlayground").then((m) => m.CodePlayground),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-line overflow-hidden">
        <div className="h-10 bg-[#1B1714]" />
        <div className="h-[260px] bg-[#14110F] flex items-center justify-center text-xs text-white/50">
          Menyiapkan editor kode...
        </div>
      </div>
    ),
  }
);

interface ExerciseRunnerProps {
  exercise: RawExercise;
  onComplete?: (exerciseId: string, passed: boolean) => void;
  onHintRequest?: () => void;
}

function submitAttemptToServer(exercise: RawExercise, passed: boolean, codeOrAnswer: string, result: any = {}) {
  const correctOpt = exercise.options?.find((o) => o.id === exercise.answer);
  fetch("/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      exerciseId: exercise.id,
      language: exercise.language || exercise.kind,
      code: codeOrAnswer,
      passed,
      result,
      srsCard:
        !passed && exercise.srs
          ? {
              sourceId: exercise.id,
              question: exercise.prompt,
              answer: `${correctOpt ? `Jawaban: ${correctOpt.text}\n\n` : ""}${exercise.explanation || ""}`.trim(),
              track: exercise.track.toUpperCase(),
            }
          : undefined,
    }),
  }).catch(() => {});
}

export function ExerciseRunner({ exercise, onComplete, onHintRequest }: ExerciseRunnerProps) {
  // MCQ & UI-predict state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Fill-blank state
  const blankCount = exercise.answers?.length || 1;
  const [blanks, setBlanks] = useState<string[]>(Array(blankCount).fill(""));

  // Parsons state
  const [orderedLines, setOrderedLines] = useState<Array<{ text: string; indent: number; origIdx: number }>>([]);

  useEffect(() => {
    setSelectedOption(null);
    setChecked(false);
    setIsCorrect(null);
    setBlanks(Array(exercise.answers?.length || 1).fill(""));

    if (exercise.kind === "parsons" && exercise.lines) {
      const items = exercise.lines.map((l, i) => ({ ...l, origIdx: i }));
      // Deterministic gentle shuffle so SSR/hydration stays consistent
      const shuffled = [...items].reverse();
      if (shuffled.length >= 3) {
        const tmp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = tmp;
      }
      setOrderedLines(exercise.shuffle === false ? items : shuffled);
    }
  }, [exercise]);

  const fireSuccess = () => {
    try {
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
    } catch {
      // ignore
    }
  };

  // --- CODE ---
  if (exercise.kind === "code") {
    const lang =
      exercise.language === "rust" || exercise.language === "kotlin" || exercise.language === "dart"
        ? exercise.language
        : "python";

    return (
      <div className="space-y-3">
        <div className="p-4 rounded-xl bg-surface-50 border border-line text-sm text-ink-800 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-ink-900">
              {exercise.title || "Latihan Kode"}
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-700 font-semibold">
              +{exercise.points} XP
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-ink-700 leading-relaxed whitespace-pre-line">
            {exercise.prompt}
          </p>
        </div>

        <CodePlayground
          initialCode={exercise.starter || ""}
          language={lang}
          runner={exercise.runner}
          testCases={exercise.tests?.visible || []}
          hiddenTestCases={exercise.tests?.hidden || []}
          timeLimitMs={exercise.limits?.timeMs || 5000}
          storageKey={exercise.id}
          onHintClick={onHintRequest}
          onAttempt={(passed, code, result) => {
            submitAttemptToServer(exercise, passed, code, result);
            if (passed && onComplete) onComplete(exercise.id, true);
          }}
        />
      </div>
    );
  }

  // --- SD SCENARIO ---
  if (exercise.kind === "sd-scenario") {
    return (
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1C1814] to-[#2B221B] text-white border border-white/10 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-orange-300">
              Latihan Simulator Arsitektur
            </div>
            <h3 className="text-base font-bold">{exercise.prompt}</h3>
          </div>
        </div>
        <p className="text-xs text-white/75 leading-relaxed">{exercise.explanation}</p>
        <Link
          href={`/system-design/${exercise.scenarioId || "url-shortener"}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs font-bold shadow-glow transition"
        >
          <span>Buka Skenario di Simulator</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // --- MCQ & UI-PREDICT ---
  if (exercise.kind === "mcq" || exercise.kind === "ui-predict") {
    const handleCheck = () => {
      if (!selectedOption) return;
      const ok = selectedOption === exercise.answer;
      setChecked(true);
      setIsCorrect(ok);
      submitAttemptToServer(exercise, ok, selectedOption, { selected: selectedOption });
      if (ok) {
        fireSuccess();
        if (onComplete) onComplete(exercise.id, true);
      }
    };

    return (
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-ink-900 text-white text-[11px] font-bold uppercase tracking-wider">
            {exercise.kind === "ui-predict"
              ? `Prediksi UI (${exercise.framework || "UI"})`
              : "Kuis Pilihan Ganda"}
          </span>
          <span className="text-[11px] font-mono text-orange-600 font-bold">+{exercise.points} XP</span>
        </div>

        <p className="text-sm font-semibold text-ink-900 leading-relaxed">{exercise.prompt}</p>

        {exercise.kind === "ui-predict" && exercise.code && (
          <pre className="p-4 rounded-xl bg-[#141210] text-white/90 font-mono text-xs overflow-x-auto border border-white/10 leading-relaxed">
            <code>{exercise.code}</code>
          </pre>
        )}

        <div className="space-y-2">
          {(exercise.options || []).map((opt) => {
            const isSelected = selectedOption === opt.id;
            const showGood = checked && opt.id === exercise.answer;
            const showBad = checked && isSelected && opt.id !== exercise.answer;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedOption(opt.id);
                  if (checked) {
                    setChecked(false);
                    setIsCorrect(null);
                  }
                }}
                className={cn(
                  "w-full text-left p-3.5 rounded-xl border text-xs sm:text-[13px] transition flex items-start gap-3",
                  showGood
                    ? "bg-green-50 border-green-500 text-green-900 font-semibold"
                    : showBad
                    ? "bg-red-50 border-red-400 text-red-900"
                    : isSelected
                    ? "bg-orange-50 border-orange-500 text-ink-900 font-semibold"
                    : "bg-white border-line hover:border-orange-300 text-ink-800"
                )}
              >
                <span className="w-6 h-6 rounded-full bg-surface-100 border border-line flex items-center justify-center font-mono text-[11px] font-bold uppercase flex-shrink-0">
                  {opt.id}
                </span>
                <span className="flex-1 pt-0.5">{opt.text}</span>
                {showGood && <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />}
                {showBad && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={!selectedOption}
            onClick={handleCheck}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs font-bold shadow-glow transition disabled:opacity-40"
          >
            Periksa Jawaban
          </button>
          {checked && !isCorrect && (
            <button
              type="button"
              onClick={() => {
                setChecked(false);
                setSelectedOption(null);
              }}
              className="px-4 py-2 rounded-full bg-white border border-line text-xs font-semibold text-ink-700 hover:bg-surface-100 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Coba Lagi
            </button>
          )}
        </div>

        {checked && (
          <div
            className={cn(
              "p-3.5 rounded-xl border text-xs leading-relaxed space-y-1",
              isCorrect
                ? "bg-green-50 border-green-200 text-green-900"
                : "bg-red-50 border-red-200 text-red-900"
            )}
          >
            <div className="font-bold flex items-center gap-1.5">
              {isCorrect ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-green-600" />
                  <span>Benar! Mantap sekali.</span>
                </>
              ) : (
                <>
                  <Lightbulb className="w-3.5 h-3.5 text-red-500" />
                  <span>Belum tepat — soal ini ditambahkan ke SRS jika kamu login.</span>
                </>
              )}
            </div>
            {exercise.explanation && <p>{exercise.explanation}</p>}
          </div>
        )}
      </div>
    );
  }

  // --- FILL IN THE BLANK ---
  if (exercise.kind === "fill-blank") {
    const handleCheckBlank = () => {
      const expectedList = exercise.answers || [];
      const ok = expectedList.every((accepted, idx) => {
        const userVal = (blanks[idx] || "").trim().toLowerCase();
        return accepted.some((a) => a.trim().toLowerCase() === userVal);
      });
      setChecked(true);
      setIsCorrect(ok);
      submitAttemptToServer(exercise, ok, blanks.join(" | "), { blanks });
      if (ok) {
        fireSuccess();
        if (onComplete) onComplete(exercise.id, true);
      }
    };

    return (
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-4">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider">
            Isi Bagian Rumpang
          </span>
          <span className="text-[11px] font-mono text-orange-600 font-bold">+{exercise.points} XP</span>
        </div>

        <p className="text-sm font-semibold text-ink-900 leading-relaxed whitespace-pre-line">
          {exercise.prompt}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {blanks.map((val, idx) => (
            <div key={idx} className="space-y-1">
              <label className="text-[11px] font-bold text-ink-600 uppercase">
                Isian {`{{${idx + 1}}}`}
              </label>
              <input
                type="text"
                value={val}
                onChange={(e) => {
                  const next = [...blanks];
                  next[idx] = e.target.value;
                  setBlanks(next);
                  if (checked) setChecked(false);
                }}
                placeholder={`Ketik jawaban ${idx + 1}...`}
                className="w-full h-10 px-3 rounded-xl bg-white border border-line text-xs font-mono text-ink-900 focus:outline-none focus:border-orange-500"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCheckBlank}
          className="px-5 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs font-bold shadow-glow transition"
        >
          Periksa Jawaban
        </button>

        {checked && (
          <div
            className={cn(
              "p-3.5 rounded-xl border text-xs leading-relaxed space-y-1",
              isCorrect
                ? "bg-green-50 border-green-200 text-green-900"
                : "bg-red-50 border-red-200 text-red-900"
            )}
          >
            <div className="font-bold">
              {isCorrect ? "Benar semua! Kerja bagus." : "Masih ada jawaban yang kurang tepat."}
            </div>
            {exercise.explanation && <p>{exercise.explanation}</p>}
          </div>
        )}
      </div>
    );
  }

  // --- PARSONS (Reorder code lines) ---
  if (exercise.kind === "parsons") {
    const moveLine = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= orderedLines.length) return;
      const next = [...orderedLines];
      [next[idx], next[target]] = [next[target], next[idx]];
      setOrderedLines(next);
      setChecked(false);
    };

    const handleCheckParsons = () => {
      const ok = orderedLines.every((l, i) => l.origIdx === i);
      setChecked(true);
      setIsCorrect(ok);
      submitAttemptToServer(
        exercise,
        ok,
        orderedLines.map((l) => l.text).join("\n"),
        { order: orderedLines.map((l) => l.origIdx) }
      );
      if (ok) {
        fireSuccess();
        if (onComplete) onComplete(exercise.id, true);
      }
    };

    return (
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-4">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-purple-600 text-white text-[11px] font-bold uppercase tracking-wider">
            Susun Urutan Logika (Parsons)
          </span>
          <span className="text-[11px] font-mono text-orange-600 font-bold">+{exercise.points} XP</span>
        </div>

        <p className="text-sm font-semibold text-ink-900 leading-relaxed">{exercise.prompt}</p>
        <p className="text-[11px] text-ink-500">
          Gunakan tombol ↑ / ↓ untuk menyusun baris dari atas ke bawah dalam urutan yang benar.
        </p>

        <div className="space-y-2">
          {orderedLines.map((line, idx) => (
            <div
              key={line.origIdx}
              className={cn(
                "flex items-center justify-between gap-2 p-2.5 rounded-xl border bg-white text-xs font-mono transition",
                checked && line.origIdx === idx
                  ? "border-green-400 bg-green-50/70"
                  : checked && line.origIdx !== idx
                  ? "border-red-300 bg-red-50/50"
                  : "border-line"
              )}
            >
              <div
                className="flex-1 text-ink-900"
                style={{ paddingLeft: `${line.indent * 18}px` }}
              >
                <span className="text-ink-400 mr-2">{idx + 1}.</span>
                {line.text}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveLine(idx, -1)}
                  className="p-1.5 rounded-lg bg-surface-100 hover:bg-surface-200 disabled:opacity-30 text-ink-700"
                  title="Naikkan"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === orderedLines.length - 1}
                  onClick={() => moveLine(idx, 1)}
                  className="p-1.5 rounded-lg bg-surface-100 hover:bg-surface-200 disabled:opacity-30 text-ink-700"
                  title="Turunkan"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCheckParsons}
          className="px-5 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-xs font-bold shadow-glow transition"
        >
          Periksa Urutan
        </button>

        {checked && (
          <div
            className={cn(
              "p-3.5 rounded-xl border text-xs leading-relaxed space-y-1",
              isCorrect
                ? "bg-green-50 border-green-200 text-green-900"
                : "bg-red-50 border-red-200 text-red-900"
            )}
          >
            <div className="font-bold">
              {isCorrect ? "Urutan tepat!" : "Ada baris yang belum pada posisi benarnya (ditandai merah)."}
            </div>
            {exercise.explanation && <p>{exercise.explanation}</p>}
          </div>
        )}
      </div>
    );
  }

  return null;
}
