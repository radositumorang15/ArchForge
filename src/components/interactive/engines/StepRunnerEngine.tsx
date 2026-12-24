"use client";

import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Layers,
  Database,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StepRunnerPayload, StepRunnerItem } from "@/types/interactive";

interface StepRunnerEngineProps {
  featureTitle: string;
  tagline: string;
  payload: StepRunnerPayload;
}

const TONE_CLASS: Record<NonNullable<StepRunnerItem["tone"]>, string> = {
  neutral: "bg-white border-line text-ink-900",
  orange: "bg-orange-50 border-orange-300 text-orange-900",
  green: "bg-emerald-50 border-emerald-300 text-emerald-900",
  red: "bg-red-50 border-red-300 text-red-700",
  blue: "bg-blue-50 border-blue-300 text-blue-900",
  purple: "bg-purple-50 border-purple-300 text-purple-900",
};

export function StepRunnerEngine({
  featureTitle,
  tagline,
  payload,
}: StepRunnerEngineProps) {
  const frames = payload.frames || [];
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay || frames.length <= 1) return;
    const t = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= frames.length) {
          setAutoPlay(false);
          return s;
        }
        return s + 1;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [autoPlay, frames.length]);

  if (frames.length === 0) return null;
  const current = frames[Math.min(step, frames.length - 1)];
  const hasRight = Boolean(current.rightTitle || (current.rightItems && current.rightItems.length > 0));

  return (
    <div className="p-4 sm:p-5 rounded-card bg-surface-50 border border-line space-y-4">
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-ink-900">{featureTitle}</h3>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                Step Runner
              </span>
            </div>
            <p className="text-[11px] text-ink-500">{tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setAutoPlay(false); setStep(0); }}
            title="Ulangi dari awal"
            className="p-2 rounded-full bg-white border border-line text-ink-600 hover:text-ink-900 hover:border-orange-400 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={step === 0}
            onClick={() => { setAutoPlay(false); setStep((s) => Math.max(0, s - 1)); }}
            className="p-2 rounded-full bg-white border border-line text-ink-700 hover:border-orange-400 disabled:opacity-40 transition"
            aria-label="Langkah sebelumnya"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (step >= frames.length - 1) setStep(0);
              setAutoPlay((v) => !v);
            }}
            className="px-3.5 py-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{autoPlay ? "Jeda" : `Langkah ${step + 1}/${frames.length}`}</span>
          </button>
          <button
            type="button"
            disabled={step >= frames.length - 1}
            onClick={() => { setAutoPlay(false); setStep((s) => Math.min(frames.length - 1, s + 1)); }}
            className="p-2 rounded-full bg-white border border-line text-ink-700 hover:border-orange-400 disabled:opacity-40 transition"
            aria-label="Langkah berikutnya"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Step dots */}
      <div className="flex items-center gap-1.5">
        {frames.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => { setAutoPlay(false); setStep(i); }}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all",
              i === step ? "bg-orange-500" : i < step ? "bg-orange-300" : "bg-surface-200"
            )}
            aria-label={`Langkah ${i + 1}`}
          />
        ))}
      </div>

      {/* Active Code Line */}
      <div className="rounded-xl bg-[#161310] text-white p-3.5 border border-white/10 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono text-white/45 uppercase">
          <span>{payload.language || "code"}</span>
          <span>Step #{step + 1}</span>
        </div>
        <pre className="font-mono text-xs sm:text-[13px] text-orange-300 overflow-x-auto leading-relaxed">
          <code>{current.code}</code>
        </pre>
      </div>

      <p className="text-xs sm:text-[13px] text-ink-700 leading-relaxed">
        {current.description}
      </p>

      {/* Visual Memory / State Panels */}
      <div className={cn("grid grid-cols-1 gap-3", hasRight && "md:grid-cols-2")}>
        <div className="p-3.5 rounded-xl bg-white border border-line space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-orange-500" />
            <span>{current.leftTitle || "Stack / Variabel"}</span>
          </div>
          {current.leftItems.length === 0 ? (
            <div className="text-xs text-ink-400 italic py-2">Kosong</div>
          ) : (
            <div className="space-y-1.5">
              {current.leftItems.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 transition-all",
                    TONE_CLASS[item.tone || "neutral"],
                    item.invalidated && "line-through opacity-55"
                  )}
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold">{item.name}</span>
                    {item.type && (
                      <span className="ml-1.5 text-[10px] opacity-70 font-mono">{item.type}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="font-mono text-[11px] font-semibold">{item.value}</span>
                    {item.badge && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-black/10">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {hasRight && (
          <div className="p-3.5 rounded-xl bg-white border border-line space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>{current.rightTitle || "Heap / Memori"}</span>
            </div>
            {!current.rightItems || current.rightItems.length === 0 ? (
              <div className="text-xs text-ink-400 italic py-2">Belum ada alokasi</div>
            ) : (
              <div className="space-y-1.5">
                {current.rightItems.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 transition-all",
                      TONE_CLASS[item.tone || "neutral"],
                      item.invalidated && "line-through opacity-55"
                    )}
                  >
                    <span className="font-mono font-bold truncate">{item.name}</span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="font-mono text-[11px]">{item.value}</span>
                      {item.badge && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-black/10">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Insight */}
      <div className="p-3 rounded-xl bg-orange-50/80 border border-orange-200 text-xs text-orange-950 flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
        <span>
          <strong>Inti konsep:</strong> {current.insight}
        </span>
      </div>
    </div>
  );
}
