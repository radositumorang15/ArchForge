"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Search, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";

interface PracticeViewProps {
  solvedIds?: string[];
}

export function PracticeView({ solvedIds = [] }: PracticeViewProps) {
  const [selectedPattern, setSelectedPattern] = useState<string>("Semua");
  const [selectedLevel, setSelectedLevel] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const solvedSet = new Set(solvedIds);

  const patterns = ["Semua", ...Array.from(new Set(RAW_DSA_PROBLEMS.map((q) => q.pattern)))];

  const filtered = RAW_DSA_PROBLEMS.filter((q) => {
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">
              Bank Soal Algoritma & Live Coding
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold border border-orange-500/20">
              {RAW_DSA_PROBLEMS.length} Soal Terverifikasi (Pyodide)
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Latihan 15 pola algoritma inti dengan eksekusi Python asli di browser, tes tersembunyi, dan hint bertingkat.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari soal atau pola..."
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
              "px-3.5 py-1.5 rounded-full text-xs font-semibold transition border",
              selectedLevel === lvl
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-ink-600 border-line hover:bg-surface-100"
            )}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Pattern filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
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
            {pat}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {filtered.map((q) => {
          const isSolved = solvedSet.has(q.id);
          return (
            <div
              key={q.id}
              className="p-4 rounded-xl bg-surface-50 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-orange-500/40 hover:shadow-sm transition"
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
                  <span className="px-2 py-0.5 rounded-full bg-white text-ink-600 text-[10px] font-mono border border-line">
                    {q.pattern}
                  </span>
                  <span className="text-[10px] text-ink-400 font-mono">{q.complexity}</span>
                  {isSolved && (
                    <span className="text-xs text-green-600 flex items-center gap-1 font-semibold">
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
                <span>Kerjakan Soal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 text-center rounded-xl bg-surface-50 border border-dashed border-line text-xs text-ink-500">
            Tidak ada soal DSA yang cocok dengan filter tersebut.
          </div>
        )}
      </div>
    </div>
  );
}
