"use client";

import React, { useState, useEffect } from "react";
import { Flame, CheckCircle2, XCircle, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";

interface DailyQuestion {
  id: string;
  track: string;
  prompt: string;
  options: [string, string, string];
  correctIdx: number;
  explanation: string;
}

const DAILY_POOL: DailyQuestion[] = [
  {
    id: "dq-rust-move",
    track: "RUST",
    prompt: "Di Rust, setelah `let s2 = s1;` pada tipe `String`, apa yang terjadi jika kita mencetak `s1`?",
    options: [
      "Compile error: value borrowed here after move",
      "Berjalan normal karena String otomatis Copy",
      "Runtime panic saat program dijalankan",
    ],
    correctIdx: 0,
    explanation: "`String` menyimpan data di Heap sehingga kepemilikannya berpindah (move) ke `s2`. Gunakan `&s1` (borrow) atau `.clone()`.",
  },
  {
    id: "dq-sd-cache",
    track: "SYSTEM DESIGN",
    prompt: "Jika Cache Hit Rate naik dari 80% menjadi 95%, seberapa besar penurunan beban query ke Database?",
    options: [
      "Turun 15% saja",
      "Turun 4× lipat (dari 20% miss menjadi 5% miss)",
      "Tidak berpengaruh pada beban DB",
    ],
    correctIdx: 1,
    explanation: "Beban ke DB ditentukan oleh Cache Miss Rate! Dari 20% miss ke 5% miss berarti beban DB tinggal seperempatnya.",
  },
  {
    id: "dq-py-default",
    track: "PYTHON",
    prompt: "Kenapa `def tambah(x, data=[]): data.append(x); return data` dianggap bug klasik di Python?",
    options: [
      "List tidak punya method append",
      "Default list `[]` hanya dibuat sekali dan dipakai bersama antar-panggilan",
      "Syntax error di Python 3",
    ],
    correctIdx: 1,
    explanation: "Selalu gunakan `data=None` lalu `if data is None: data = []` untuk default argument yang mutable.",
  },
  {
    id: "dq-dsa-hash",
    track: "DSA",
    prompt: "Struktur data paling tepat untuk menyelesaikan Two Sum dalam waktu rata-rata O(n)?",
    options: ["HashMap / Dictionary", "Bubble Sort + Loop", "Linked List tunggal"],
    correctIdx: 0,
    explanation: "Menyimpan angka yang sudah dilihat di HashMap membuat pengecekan `target - x` berjalan dalam O(1) rata-rata.",
  },
  {
    id: "dq-db-index",
    track: "POSTGRES",
    prompt: "Query `WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10` pada 5 juta baris paling cepat dengan index?",
    options: [
      "Tanpa index (Seq Scan)",
      "Composite B-Tree index pada (user_id, created_at DESC)",
      "Index hanya pada kolom teks deskripsi",
    ],
    correctIdx: 1,
    explanation: "Composite index `(user_id, created_at DESC)` memungkinkan Postgres mengambil 10 baris teratas langsung tanpa sorting ulang!",
  },
  {
    id: "dq-flutter-iso",
    track: "FLUTTER",
    prompt: "Bagaimana cara menjalankan parsing JSON 50MB di Flutter tanpa membuat animasi UI 60fps macet?",
    options: [
      "Jalankan di dalam build() widget",
      "Gunakan Isolate.run() untuk memindah kerja CPU ke isolate terpisah",
      "Tambahkan async/await biasa di Main Isolate",
    ],
    correctIdx: 1,
    explanation: "`async/await` tetap berjalan di Main Isolate. Tugas CPU berat wajib dipindahkan ke `Isolate.run()`.",
  },
  {
    id: "dq-ux-a11y",
    track: "UI/UX",
    prompt: "Berapa rasio kontras minimum WCAG AA untuk teks normal agar nyaman dibaca?",
    options: ["1.5 : 1", "4.5 : 1", "12 : 1"],
    correctIdx: 1,
    explanation: "WCAG AA mensyaratkan minimal 4.5:1 untuk teks biasa dan 3:1 untuk teks besar/komponen UI.",
  },
];

export function DailyChallengeCard() {
  const todayKey = new Date().toISOString().slice(0, 10);
  const dayNum = Math.floor(Date.now() / 86_400_000);
  const question = DAILY_POOL[dayNum % DAILY_POOL.length];
  const storageKey = `archforge_daily_${todayKey}`;

  const [picked, setPicked] = useState<number | null>(null);
  const [alreadyDone, setAlreadyDone] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) {
        setPicked(Number(saved));
        setAlreadyDone(true);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const handleSelect = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    try {
      window.localStorage.setItem(storageKey, String(idx));
    } catch {
      // ignore
    }

    const ok = idx === question.correctIdx;
    if (ok) {
      try {
        confetti({ particleCount: 35, spread: 55, origin: { y: 0.75 } });
      } catch {
        // ignore
      }
    } else {
      // Auto-queue missed daily challenge into FSRS review deck
      fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseId: `${question.id}-${todayKey}`,
          language: "text",
          code: question.options[idx],
          passed: false,
          result: { source: "daily-challenge" },
          srsCard: {
            sourceId: question.id,
            question: `[Tantangan Harian • ${question.track}] ${question.prompt}`,
            answer: `Jawaban benar: ${question.options[question.correctIdx]}\n\n${question.explanation}`,
            track: question.track,
          },
        }),
      }).catch(() => {});
    }
  };

  const isCorrect = picked === question.correctIdx;

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1E1914] to-[#2B231C] text-white border border-white/10 shadow-md space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-orange-300">
              Tantangan 1 Menit Hari Ini • {question.track}
            </div>
            <div className="text-xs text-white/60">Pemanasan cepat sebelum lanjut belajar</div>
          </div>
        </div>
        {picked !== null && (
          <span
            className={cn(
              "px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1",
              isCorrect
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : "bg-orange-500/20 text-orange-300 border border-orange-500/30"
            )}
          >
            <Sparkles className="w-3 h-3" />
            {alreadyDone ? "Sudah dijawab hari ini" : isCorrect ? "+15 XP Harian!" : "Masuk Soal Ulang FSRS"}
          </span>
        )}
      </div>

      <p className="text-sm font-semibold leading-relaxed text-white">{question.prompt}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {question.options.map((opt, idx) => {
          const selected = picked === idx;
          const correct = idx === question.correctIdx;
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => handleSelect(idx)}
              className={cn(
                "text-left p-3 rounded-xl border text-xs font-medium transition-all",
                picked === null &&
                  "bg-white/5 border-white/10 hover:border-orange-400 hover:bg-white/10 text-white/90 cursor-pointer",
                picked !== null && correct && "bg-emerald-500/20 border-emerald-400 text-emerald-100 font-semibold",
                picked !== null && selected && !correct && "bg-red-500/20 border-red-400 text-red-100",
                picked !== null && !selected && !correct && "bg-white/[0.02] border-white/5 text-white/40"
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          className={cn(
            "p-3 rounded-xl border text-xs leading-relaxed flex items-start justify-between gap-3",
            isCorrect
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-100"
              : "bg-orange-500/15 border-orange-500/30 text-orange-100"
          )}
        >
          <div className="flex items-start gap-2">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
            )}
            <span>{question.explanation}</span>
          </div>
          {!isCorrect && (
            <Link
              href="/review"
              className="text-[11px] font-bold text-orange-300 hover:underline whitespace-nowrap inline-flex items-center gap-1"
            >
              Review FSRS <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
