"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Lightbulb, Sparkles, Clock, CheckCircle2 } from "lucide-react";
import type { RawDsaProblem } from "@/lib/content-store";
import type { DsaRustPack } from "@/data/dsa-rust";
import { cn } from "@/lib/utils";

const CodePlayground = dynamic(
  () => import("@/components/learn/CodePlayground").then((m) => m.CodePlayground),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-line overflow-hidden">
        <div className="h-10 bg-[#1B1714]" />
        <div className="h-[320px] bg-[#14110F] flex items-center justify-center text-xs text-white/50">
          Menyiapkan editor Python (Pyodide)...
        </div>
      </div>
    ),
  }
);

export function DsaProblemWorkspace({
  problem,
  rustPack,
}: {
  problem: RawDsaProblem;
  rustPack?: DsaRustPack;
}) {
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [lang, setLang] = useState<"python" | "rust">("python");

  const handleAttempt = (passed: boolean, code: string, result: any) => {
    fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: problem.id,
        language: "python",
        code,
        passed,
        result,
        srsCard: !passed
          ? {
              sourceId: problem.id,
              question: `DSA (${problem.pattern}): ${problem.title} — ${problem.story}`,
              answer: `Kompleksitas: ${problem.complexity}\n\n${problem.solution}`,
              track: "DSA",
            }
          : undefined,
      }),
    }).catch(() => {});

    if (passed) setSolved(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-orange-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Bank Soal DSA</span>
        </Link>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-surface-100 border border-line font-mono text-ink-700">
            {problem.pattern}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-mono font-semibold">
            {problem.complexity}
          </span>
          {solved && (
            <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 font-bold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Lulus Semua Tes!
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Problem description, signatures, hints */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-700 uppercase">
                {problem.tier === 1 ? "Pemula" : problem.tier === 2 ? "Menengah" : "Lanjut"}
              </span>
              <span className="text-[11px] text-ink-400 inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> Limit {Math.round(problem.limits.timeMs / 1000)}s
              </span>
            </div>
            <h1 className="text-xl font-bold text-ink-900">
              {problem.order}. {problem.title}
            </h1>
            <p className="text-sm text-ink-700 leading-relaxed">{problem.story}</p>

            <div className="space-y-2 pt-2 border-t border-line text-xs">
              <div>
                <span className="font-bold text-ink-800 block mb-1">Signature Python:</span>
                <code className="block p-2 rounded-lg bg-[#141210] text-orange-300 font-mono text-[11px]">
                  {problem.signature}
                </code>
              </div>
              {problem.rustSignature && (
                <div>
                  <span className="font-bold text-ink-800 block mb-1">Tantangan Ekstra (Signature Rust):</span>
                  <code className="block p-2 rounded-lg bg-[#141210] text-white/80 font-mono text-[11px]">
                    {problem.rustSignature}
                  </code>
                </div>
              )}
            </div>
          </div>

          {/* Hints */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E7803D] via-[#F28A3E] to-[#EEA66A] text-white space-y-3">
            <div className="font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Hint Bertingkat & Solusi</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {problem.hints.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setHintIdx(hintIdx === i ? null : i)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold border transition",
                    hintIdx === i ? "bg-white text-orange-600 border-white" : "bg-white/20 text-white border-white/25"
                  )}
                >
                  H{i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setHintIdx(hintIdx === 99 ? null : 99)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-bold border transition",
                  hintIdx === 99 ? "bg-white text-orange-600 border-white" : "bg-white/20 text-white border-white/25"
                )}
              >
                Solusi {lang === "rust" ? "Rust" : "Python"}
              </button>
            </div>
            {hintIdx !== null && (
              <div className="p-3 rounded-xl bg-black/25 border border-white/20 text-xs">
                {hintIdx === 99 ? (
                  <pre className="font-mono text-[11px] overflow-x-auto text-white/95">
                    {lang === "rust" && rustPack ? rustPack.solution : problem.solution}
                  </pre>
                ) : (
                  <div className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{problem.hints[hintIdx]}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Real Pyodide (Python) / rustc Playground (Rust) Editor */}
        <div className="lg:col-span-7 space-y-3">
          {rustPack && (
            <div className="inline-flex items-center p-1 rounded-full bg-surface-100 border border-line text-xs font-bold">
              <button
                type="button"
                onClick={() => { setLang("python"); setHintIdx(null); }}
                className={cn(
                  "px-4 py-1.5 rounded-full transition",
                  lang === "python" ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-900"
                )}
              >
                Python (Pyodide)
              </button>
              <button
                type="button"
                onClick={() => { setLang("rust"); setHintIdx(null); }}
                className={cn(
                  "px-4 py-1.5 rounded-full transition",
                  lang === "rust" ? "bg-orange-500 text-white shadow-sm" : "text-ink-500 hover:text-ink-900"
                )}
              >
                Rust (rustc)
              </button>
            </div>
          )}

          {lang === "python" || !rustPack ? (
            <CodePlayground
              key={`${problem.id}-py`}
              initialCode={problem.starter}
              language="python"
              runner="pyodide"
              testCases={problem.tests.visible}
              hiddenTestCases={problem.tests.hidden}
              timeLimitMs={problem.limits.timeMs}
              storageKey={problem.id}
              onAttempt={handleAttempt}
              onHintClick={() => setHintIdx(0)}
            />
          ) : (
            <CodePlayground
              key={`${problem.id}-rs`}
              initialCode={rustPack.starter}
              language="rust"
              runner="judge0"
              timeLimitMs={problem.limits.timeMs}
              storageKey={`${problem.id}-rust`}
              onHintClick={() => setHintIdx(0)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
