"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Search, Code2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RawDsaProblem } from "@/lib/content-store";

const PATTERN_LABELS: Record<string, { label: string; tip: string }> = {
  "two-pointers": { label: "Two Pointers (2 Penunjuk)", tip: "Pakai saat array terurut untuk mencari pasangan dengan hemat memori." },
  "sliding-window": { label: "Sliding Window (Jendela Geser)", tip: "Pakai untuk menghitung rentang/subarray k elemen berturut-turut." },
  "binary-search": { label: "Binary Search (Bagi Dua)", tip: "Pakai saat jawaban bisa dicek monotonik agar tidak perlu coba semua nilai." },
  "hash-map": { label: "Hash Map (Pencarian Cepat)", tip: "Pakai untuk menghitung frekuensi atau cek duplikat dalam O(1)." },
  stack: { label: "Stack (Tumpukan LIFO)", tip: "Cocok untuk tanda kurung seimbang, undo, dan pasangan terakhir." },
  bfs: { label: "BFS (Cari Terpendek)", tip: "Pakai untuk mencari jalan terpendek di grid atau graf tanpa bobot." },
  dfs: { label: "DFS (Telusur Mendalam)", tip: "Cocok untuk menghitung pulau, komponen terhubung, dan pohon." },
  heap: { label: "Heap (Antrean Prioritas)", tip: "Pakai saat selalu butuh nilai terbesar/terkecil (top K)." },
  backtracking: { label: "Backtracking (Coba Semua)", tip: "Bangun semua kombinasi atau himpunan bagian langkah demi langkah." },
  dp: { label: "Dynamic Programming", tip: "Simpan hasil sub-masalah agar tidak dihitung berulang." },
  greedy: { label: "Greedy (Pilihan Terbaik Kini)", tip: "Ambil keputusan lokal optimal seperti jadwal rapat tercepat selesai." },
  intervals: { label: "Intervals (Rentang Waktu)", tip: "Urutkan lalu gabungkan rentang yang saling tumpang tindih." },
  "topological-sort": { label: "Topological Sort", tip: "Urutkan tugas atau mata kuliah yang memiliki prasyarat." },
  "union-find": { label: "Union-Find (Kelompok)", tip: "Cek dengan cepat apakah dua elemen berada di grup yang sama." },
  "prefix-sum": { label: "Prefix Sum (Jumlah Awal)", tip: "Hitung total rentang subarray secara instan." },
};

interface PracticeViewProps {
  solvedIds?: string[];
  problems: Array<Pick<RawDsaProblem, "id" | "order" | "tier" | "pattern" | "title" | "story">>;
}

export function PracticeView({ solvedIds = [], problems }: PracticeViewProps) {
  const [selectedPattern, setSelectedPattern] = useState<string>("Semua");
  const [selectedLevel, setSelectedLevel] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const solvedSet = new Set(solvedIds);

  const patterns = ["Semua", ...Array.from(new Set(problems.map((q) => q.pattern)))];
  const activePatternInfo = selectedPattern !== "Semua" ? PATTERN_LABELS[selectedPattern] : null;

  const filtered = problems.filter((q) => {
    const matchPattern = selectedPattern === "Semua" || q.pattern === selectedPattern;
    const matchLevel =
      selectedLevel === "Semua" ||
      (selectedLevel === "Pemula" && q.tier === 1) ||
      (selectedLevel === "Menengah" && q.tier === 2) ||
      (selectedLevel === "Lanjut" && q.tier >= 3);
    const matchSearch =
      !search.trim() ||
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      q.pattern.toLowerCase().includes(search.toLowerCase()) ||
      q.story.toLowerCase().includes(search.toLowerCase());
    return matchPattern && matchLevel && matchSearch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">
            Latihan Kode & Pola Algoritma
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Mulai dari level <strong>Pemula</strong> dulu. Semua soal berjalan dengan Python asli (Pyodide) langsung di browser!
          </p>
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari soal..."
            className="w-full h-9 pl-9 pr-3 rounded-full bg-surface-50 border border-line text-xs focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Level filter */}
      <div className="flex flex-wrap items-center gap-2">
        {["Semua", "Pemula", "Menengah", "Lanjut"].map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setSelectedLevel(lvl)}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold transition border",
              selectedLevel === lvl
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-ink-600 border-line hover:bg-surface-100"
            )}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Friendly Pattern filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {patterns.map((pat) => (
          <button
            key={pat}
            type="button"
            onClick={() => setSelectedPattern(pat)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition",
              selectedPattern === pat
                ? "bg-ink-900 text-white shadow-sm"
                : "bg-surface-100 text-ink-600 hover:bg-surface-200 hover:text-ink-900"
            )}
          >
            {pat === "Semua" ? "Semua Pola" : PATTERN_LABELS[pat]?.label || pat}
          </button>
        ))}
      </div>

      {activePatternInfo && (
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Kapan memakai {activePatternInfo.label}?</strong> {activePatternInfo.tip}
          </span>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-3">
        {filtered.map((q) => {
          const isSolved = solvedSet.has(q.id);
          const pInfo = PATTERN_LABELS[q.pattern];
          return (
            <div
              key={q.id}
              className="p-4 rounded-2xl bg-surface-50 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-orange-500/40 transition"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                      q.tier === 1
                        ? "bg-green-50 text-green-700 border-green-200"
                        : q.tier === 2
                        ? "bg-yellow-50 text-yellow-800 border-yellow-200"
                        : "bg-orange-50 text-orange-700 border-orange-200"
                    )}
                  >
                    {q.tier === 1 ? "Pemula" : q.tier === 2 ? "Menengah" : "Lanjut"}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-ink-700 text-[11px] font-medium border border-line">
                    {pInfo?.label || q.pattern}
                  </span>
                  {isSolved && (
                    <span className="text-xs text-green-600 inline-flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-ink-900">
                  {q.order}. {q.title}
                </h3>
                <p className="text-xs text-ink-600 line-clamp-2">{q.story}</p>
              </div>

              <Link
                href={`/practice/${q.id}`}
                className="px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition whitespace-nowrap self-end sm:self-auto"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Kerjakan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 text-center rounded-xl bg-surface-50 border border-dashed border-line text-xs text-ink-500">
            Tidak ada soal yang cocok dengan filter tersebut.
          </div>
        )}
      </div>
    </div>
  );
}
