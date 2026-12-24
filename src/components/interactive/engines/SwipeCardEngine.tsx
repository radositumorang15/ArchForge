"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Flame,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import type { SwipeCardPayload } from "@/types/interactive";

interface SwipeCardEngineProps {
  lessonId: string;
  featureTitle: string;
  tagline: string;
  payload: SwipeCardPayload;
}

export function SwipeCardEngine({
  lessonId,
  featureTitle,
  tagline,
  payload,
}: SwipeCardEngineProps) {
  const cards = payload.cards || [];
  const [idx, setIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<"left" | "right" | null>(null);
  const [done, setDone] = useState(false);

  const current = cards[idx];
  const isCorrect = picked !== null && current && picked === current.correctSide;

  const handlePick = useCallback(
    (side: "left" | "right") => {
      if (!current || picked !== null || done) return;
      setPicked(side);
      const ok = side === current.correctSide;

      if (ok) {
        setScore((s) => s + 1);
        setCombo((c) => {
          const next = c + 1;
          setBestCombo((b) => Math.max(b, next));
          return next;
        });
      } else {
        setCombo(0);
        // Optionally queue missed card into FSRS review for logged-in users (fails silently for guests)
        fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exerciseId: `${lessonId}-swipe-${current.id}`,
            language: "text",
            code: side === "left" ? current.leftLabel : current.rightLabel,
            passed: false,
            result: { feature: featureTitle },
            srsCard: {
              sourceId: `${lessonId}-swipe-${current.id}`,
              question: `[${featureTitle}] ${current.prompt}`,
              answer: `Jawaban benar: ${current.correctSide === "left" ? current.leftLabel : current.rightLabel}\n\n${current.explanation}`,
              track: lessonId.split("-")[0].toUpperCase(),
            },
          }),
        }).catch(() => {});
      }
    },
    [current, picked, done, lessonId, featureTitle]
  );

  const handleNext = useCallback(() => {
    if (idx + 1 < cards.length) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setDone(true);
      if (score >= Math.ceil(cards.length * 0.7)) {
        try {
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.75 } });
        } catch {
          // ignore
        }
      }
    }
  }, [idx, cards.length, score]);

  const handleReset = () => {
    setIdx(0);
    setCombo(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (done) return;
      if (picked === null) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          handlePick("left");
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handlePick("right");
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, picked, handlePick, handleNext]);

  if (cards.length === 0) return null;

  return (
    <div className="p-4 sm:p-5 rounded-card bg-surface-50 border border-line space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-ink-900">{featureTitle}</h3>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                Swipe Card
              </span>
            </div>
            <p className="text-[11px] text-ink-500">{tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {combo > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white font-bold inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-current" /> {combo}x
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-white border border-line font-mono font-semibold text-ink-700">
            {done ? cards.length : idx + 1}/{cards.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-300"
          style={{ width: `${((done ? cards.length : idx) / cards.length) * 100}%` }}
        />
      </div>

      {done ? (
        <div className="p-5 rounded-2xl bg-white border border-line text-center space-y-3 af-step-enter">
          <div className="text-2xl font-bold font-mono text-orange-600">
            {score} / {cards.length} Benar
          </div>
          <p className="text-xs text-ink-600">
            Combo tertinggi: <strong>{bestCombo}x</strong>.{" "}
            {score === cards.length
              ? "Sempurna! Instingmu di materi ini sudah tajam."
              : "Kartu yang terlewat otomatis disiapkan untuk diulang di Review Harian (FSRS)."}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Main Lagi</span>
          </button>
        </div>
      ) : (
        <div key={current.id} className="space-y-3.5 af-step-enter">
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-line shadow-card space-y-3">
            <p className="text-sm font-semibold text-ink-900 leading-relaxed">
              {current.prompt}
            </p>
            {current.code && (
              <pre className="p-3 rounded-xl bg-[#161310] text-orange-200 font-mono text-xs overflow-x-auto leading-relaxed">
                <code>{current.code}</code>
              </pre>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(["left", "right"] as const).map((side) => {
              const label = side === "left" ? current.leftLabel : current.rightLabel;
              const isSelected = picked === side;
              const isRightChoice = current.correctSide === side;
              return (
                <button
                  key={side}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(side)}
                  className={cn(
                    "p-3.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition flex items-center justify-between gap-2",
                    picked === null
                      ? "bg-white border-line hover:border-orange-500 hover:bg-orange-50/40 text-ink-900"
                      : isRightChoice
                      ? "bg-green-50 border-green-500 text-green-900"
                      : isSelected
                      ? "bg-red-50 border-red-400 text-red-900"
                      : "bg-white/60 border-line text-ink-400"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    {side === "left" ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-ink-400 flex-shrink-0" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-ink-400 flex-shrink-0" />
                    )}
                    <span>{label}</span>
                  </span>
                  {picked !== null && isRightChoice && (
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                  )}
                  {picked !== null && isSelected && !isRightChoice && (
                    <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div
              className={cn(
                "p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 af-step-enter",
                isCorrect
                  ? "bg-green-50 border-green-200 text-green-900"
                  : "bg-orange-50 border-orange-200 text-orange-950"
              )}
            >
              <div className="leading-relaxed">
                <strong>{isCorrect ? "Tepat!" : "Belum tepat:"}</strong> {current.explanation}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-full bg-ink-900 hover:bg-black text-white font-bold text-xs whitespace-nowrap self-end sm:self-auto transition"
              >
                {idx + 1 < cards.length ? "Kartu Berikutnya →" : "Lihat Skor"}
              </button>
            </div>
          )}

          {picked === null && (
            <p className="text-[11px] text-ink-400 text-center">
              Tip: bisa pakai tombol panah keyboard <code>←</code> / <code>→</code>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
