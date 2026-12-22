"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, RotateCcw, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

interface ReviewCardItem {
  id: number;
  sourceId: string;
  track: string;
  question: string;
  answer: string;
  reps: number;
  stability?: number;
  difficulty?: number;
  state?: number;
}

interface SRSReviewViewProps {
  fallbackCards?: ReviewCardItem[];
}

export function SRSReviewView({ fallbackCards = [] }: SRSReviewViewProps) {
  const [cards, setCards] = useState<ReviewCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncedWithDb, setSyncedWithDb] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [nextDueInfo, setNextDueInfo] = useState<string | null>(null);

  const loadCards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/review");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.cards)) {
          setCards(data.cards);
          setSyncedWithDb(true);
          setLoading(false);
          return;
        }
      }
    } catch {
      // fall through to starter deck
    }
    setCards(fallbackCards);
    setSyncedWithDb(false);
    setLoading(false);
  }, [fallbackCards]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const currentCard = cards[currentIndex];

  const handleRate = useCallback(
    async (rating: 1 | 2 | 3 | 4) => {
      if (!currentCard) return;

      if (syncedWithDb && currentCard.id > 0) {
        try {
          const res = await fetch("/api/review", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cardId: currentCard.id, rating }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.nextDue) {
              const due = new Date(data.nextDue);
              setNextDueInfo(
                `Dijadwalkan ulang: ${due.toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                })}`
              );
            }
          }
        } catch {
          // ignore
        }
      }

      if (currentIndex + 1 < cards.length) {
        setCurrentIndex((i) => i + 1);
        setShowAnswer(false);
      } else {
        setSessionCompleted(true);
        try {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
        } catch {
          // ignore
        }
      }
    },
    [currentCard, currentIndex, cards.length, syncedWithDb]
  );

  // Keyboard shortcuts: Space to reveal, 1-4 to rate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sessionCompleted || loading || !currentCard) return;
      if (e.code === "Space" && !showAnswer) {
        e.preventDefault();
        setShowAnswer(true);
      } else if (showAnswer && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sessionCompleted, loading, currentCard, showAnswer, handleRate]);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-3 text-ink-500 text-xs">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-orange-500" />
        <p>Memuat deck FSRS...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Tidak Ada Kartu Jatuh Tempo!</h2>
        <p className="text-xs text-ink-500">
          Semua kartu FSRS sudah ditinjau. Lanjutkan belajar materi baru — soal yang salah akan otomatis masuk ke sini.
        </p>
        <Link
          href="/tracks"
          className="inline-block px-5 py-2 rounded-full bg-orange-500 text-white text-xs font-semibold"
        >
          Jelajahi Materi
        </Link>
      </div>
    );
  }

  if (sessionCompleted) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-ink-900">Sesi Review Selesai!</h2>
          <p className="text-sm text-ink-500">
            Kamu sudah meninjau {cards.length} kartu dengan penjadwalan FSRS (ts-fsrs).
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCurrentIndex(0);
              setShowAnswer(false);
              setSessionCompleted(false);
              loadCards();
            }}
            className="px-4 py-2 rounded-full bg-surface-100 hover:bg-surface-200 text-ink-800 text-xs font-semibold inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Muat Ulang
          </button>
          <Link
            href="/dashboard"
            className="px-5 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold shadow-glow"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
        <Link href="/dashboard" className="flex items-center gap-1.5 hover:text-ink-900">
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-surface-100 border border-line text-[10px] font-mono">
            {syncedWithDb ? "FSRS Neon DB" : "Mode Tamu (ts-fsrs)"}
          </span>
          <span className="font-mono">
            Kartu {currentIndex + 1} / {cards.length}
          </span>
        </div>
      </div>

      <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      <div className="bg-surface-50 border border-line rounded-card p-6 sm:p-8 shadow-card space-y-6 min-h-[300px] flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold uppercase tracking-wider">
              {currentCard.track}
            </span>
            <span className="text-xs text-ink-400 font-mono">
              Repetisi: {currentCard.reps}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-ink-900 leading-snug">
            {currentCard.question}
          </h2>

          {showAnswer && (
            <div className="p-4 rounded-xl bg-white border border-line text-sm text-ink-800 leading-relaxed whitespace-pre-line">
              {currentCard.answer}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-line space-y-2">
          {nextDueInfo && (
            <div className="text-center text-[11px] text-green-700 font-semibold">
              {nextDueInfo}
            </div>
          )}
          {!showAnswer ? (
            <button
              type="button"
              onClick={() => setShowAnswer(true)}
              className="w-full py-3 rounded-full bg-ink-900 hover:bg-black text-white font-semibold text-sm transition"
            >
              Tampilkan Jawaban (Spasi)
            </button>
          ) : (
            <div className="space-y-2">
              <div className="text-center text-[11px] font-semibold text-ink-500">
                Seberapa mudah kamu mengingatnya? (Tekan 1–4)
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { r: 1 as const, label: "Lagi", sub: "Segera", cls: "bg-red-50 hover:bg-red-100 border-red-200 text-red-700" },
                  { r: 2 as const, label: "Sulit", sub: "Lebih cepat", cls: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200 text-yellow-800" },
                  { r: 3 as const, label: "Bagus", sub: "FSRS normal", cls: "bg-green-50 hover:bg-green-100 border-green-200 text-green-700" },
                  { r: 4 as const, label: "Mudah", sub: "Lebih lama", cls: "bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700" },
                ].map((btn) => (
                  <button
                    key={btn.r}
                    type="button"
                    onClick={() => handleRate(btn.r)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center ${btn.cls}`}
                  >
                    <span>
                      {btn.r}. {btn.label}
                    </span>
                    <span className="text-[10px] font-normal opacity-75 mt-0.5">{btn.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
