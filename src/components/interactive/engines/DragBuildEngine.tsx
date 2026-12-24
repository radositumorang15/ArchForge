"use client";

import React, { useState } from "react";
import {
  Sparkles,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import type { DragBuildPayload } from "@/types/interactive";

interface DragBuildEngineProps {
  featureTitle: string;
  tagline: string;
  payload: DragBuildPayload;
}

export function DragBuildEngine({
  featureTitle,
  tagline,
  payload,
}: DragBuildEngineProps) {
  const { instruction, items, correctOrder, explanation } = payload;

  // Deterministic shuffled bank so it's never already solved on load
  const initialBank = React.useMemo(() => {
    const arr = [...items];
    // Rotate by 1 + reverse odd indices deterministically
    if (arr.length > 2) {
      const first = arr.shift()!;
      arr.push(first);
      [arr[0], arr[arr.length - 2]] = [arr[arr.length - 2], arr[0]];
    }
    return arr;
  }, [items]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);

  const itemMap = React.useMemo(() => new Map(items.map((it) => [it.id, it])), [items]);
  const availableItems = initialBank.filter((it) => !selectedIds.includes(it.id));

  const addItem = (id: string) => {
    setChecked(null);
    setSelectedIds((prev) => [...prev, id]);
  };

  const removeItem = (id: string) => {
    setChecked(null);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= selectedIds.length) return;
    setChecked(null);
    setSelectedIds((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleCheck = () => {
    const isExact =
      selectedIds.length === correctOrder.length &&
      selectedIds.every((id, i) => id === correctOrder[i]);
    setChecked(isExact);
    if (isExact) {
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.75 } });
      } catch {
        // ignore
      }
    }
  };

  const handleReset = () => {
    setSelectedIds([]);
    setChecked(null);
  };

  return (
    <div className="rounded-card bg-surface-50 border border-line overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#1E1914] to-[#2B231C] text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Lab Interaktif • Susun Blok
            </span>
          </div>
          <h3 className="text-base font-bold mt-0.5">{featureTitle}</h3>
          <p className="text-xs text-white/75">{tagline}</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Ulangi
        </button>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-xs font-semibold text-ink-800">{instruction}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bank of blocks */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              Blok Tersedia ({availableItems.length})
            </div>
            <div className="space-y-2 min-h-[160px] p-3 rounded-xl bg-white border border-dashed border-line">
              {availableItems.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-ink-400 py-8">
                  Semua blok sudah dipasang! Klik &ldquo;Periksa Susunan&rdquo;.
                </div>
              ) : (
                availableItems.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => addItem(it.id)}
                    className="w-full text-left p-2.5 rounded-lg bg-surface-50 hover:bg-orange-50 border border-line hover:border-orange-300 flex items-center justify-between gap-2 transition group"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-ink-900 group-hover:text-orange-700">
                        {it.label}
                      </div>
                      {it.hint && <div className="text-[11px] text-ink-500">{it.hint}</div>}
                    </div>
                    <Plus className="w-4 h-4 text-ink-400 group-hover:text-orange-600 flex-shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Assembled zone */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              Susunan Kamu ({selectedIds.length}/{correctOrder.length})
            </div>
            <div className="space-y-2 min-h-[160px] p-3 rounded-xl bg-[#141210] border border-white/10">
              {selectedIds.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-white/45 py-8 text-center">
                  Klik blok di sebelah kiri untuk menyusun dari urutan #1 sampai #{correctOrder.length}.
                </div>
              ) : (
                selectedIds.map((id, idx) => {
                  const it = itemMap.get(id);
                  if (!it) return null;
                  const slotOk = checked !== null && correctOrder[idx] === id;
                  const slotBad = checked === false && correctOrder[idx] !== id;
                  return (
                    <div
                      key={id}
                      className={cn(
                        "p-2.5 rounded-lg border flex items-center justify-between gap-2 transition",
                        slotOk
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-100"
                          : slotBad
                          ? "bg-red-500/20 border-red-400 text-red-100"
                          : "bg-white/10 border-white/15 text-white"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded bg-orange-500/30 text-orange-300 text-[10px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-mono font-semibold truncate">{it.label}</span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-white/15 disabled:opacity-30"
                          aria-label="Naikkan"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === selectedIds.length - 1}
                          className="p-1 rounded hover:bg-white/15 disabled:opacity-30"
                          aria-label="Turunkan"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(id)}
                          className="p-1 rounded hover:bg-red-500/30 text-red-300"
                          aria-label="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Actions + Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={selectedIds.length !== correctOrder.length}
            onClick={handleCheck}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-xs font-bold transition shadow-sm"
          >
            Periksa Susunan
          </button>

          {checked === true && (
            <div className="flex-1 p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Sempurna!</strong> {explanation}
              </div>
            </div>
          )}

          {checked === false && (
            <div className="flex-1 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
              <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Belum tepat.</strong> Blok berwarna merah belum di posisi yang benar. Gunakan panah naik/turun untuk memperbaikinya!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
