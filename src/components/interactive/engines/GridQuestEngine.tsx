"use client";

import React, { useState, useMemo } from "react";
import {
  Sparkles,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Zap,
  Play,
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import type { GridQuestPayload } from "@/types/interactive";

interface GridQuestEngineProps {
  featureTitle: string;
  tagline: string;
  payload: GridQuestPayload;
}

type Pos = [number, number];

export function GridQuestEngine({
  featureTitle,
  tagline,
  payload,
}: GridQuestEngineProps) {
  const { rows, cols, mode, data } = payload;

  // --- MODE 1: BITS (8-bit binary switches -> hit target number/ASCII) ---
  const targets = (data.targets as Array<{ value: number; label: string }>) || [
    { value: 42, label: "42 (Answer to Everything)" },
    { value: 65, label: "65 (Huruf ASCII 'A')" },
    { value: 255, label: "255 (Nilai maksimum 1 Byte)" },
  ];
  const [bitTargetIdx, setBitTargetIdx] = useState(0);
  const [bits, setBits] = useState<number[]>(() => Array(cols).fill(0));
  const bitSum = bits.reduce((acc, b, i) => acc + (b ? Math.pow(2, cols - 1 - i) : 0), 0);
  const currentBitTarget = targets[bitTargetIdx] || targets[0];
  const bitSolved = mode === "bits" && bitSum === currentBitTarget.value;

  // --- MODE 2: PATH (Grid navigation: Robot / Maze / Null Mines / Terminal) ---
  const startPos = (data.start as Pos) || [0, 0];
  const goalPos = (data.goal as Pos) || [rows - 1, cols - 1];
  const walls = useMemo(
    () => new Set(((data.walls as Pos[]) || []).map(([r, c]) => `${r},${c}`)),
    [data.walls]
  );
  const hazards = useMemo(
    () => new Set(((data.hazards as Pos[]) || []).map(([r, c]) => `${r},${c}`)),
    [data.hazards]
  );
  const labels = (data.labels as Record<string, string>) || {};
  const [pos, setPos] = useState<Pos>(startPos);
  const [visited, setVisited] = useState<string[]>([`${startPos[0]},${startPos[1]}`]);
  const [pathMsg, setPathMsg] = useState<string>(
    (data.startHint as string) || "Gunakan tombol arah untuk mencapai target."
  );
  const [crashed, setCrashed] = useState(false);
  const pathSolved = mode === "path" && pos[0] === goalPos[0] && pos[1] === goalPos[1];

  const move = (dr: number, dc: number) => {
    if (pathSolved) return;
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
      setPathMsg("Mentok batas grid! Coba arah lain.");
      return;
    }
    const key = `${nr},${nc}`;
    if (walls.has(key)) {
      setPathMsg((data.wallMsg as string) || "Terhalang tembok/hambatan! Pilih jalur lain.");
      return;
    }
    if (hazards.has(key)) {
      setCrashed(true);
      setPos([nr, nc]);
      setPathMsg(
        (data.hazardMsg as string) || "Ups! Terkena jebakan/Null! Klik Reset untuk coba lagi."
      );
      return;
    }
    setCrashed(false);
    setPos([nr, nc]);
    setVisited((v) => (v.includes(key) ? v : [...v, key]));
    if (nr === goalPos[0] && nc === goalPos[1]) {
      setPathMsg((data.winMsg as string) || "Target tercapai dengan mulus!");
      try {
        confetti({ particleCount: 40, spread: 55, origin: { y: 0.75 } });
      } catch {
        // ignore
      }
    } else {
      setPathMsg(labels[key] ? `Masuk ke sel: ${labels[key]}` : `Posisi sekarang: (${nr}, ${nc})`);
    }
  };

  // --- MODE 3: MATRIX (NumPy slicing / broadcasting / transpose visual) ---
  const ops = (data.ops as Array<{ id: string; label: string; code: string; insight: string; activeCells: Pos[] }>) || [];
  const [activeOpIdx, setActiveOpIdx] = useState(0);
  const currentOp = ops[activeOpIdx];
  const activeSet = useMemo(
    () => new Set((currentOp?.activeCells || []).map(([r, c]) => `${r},${c}`)),
    [currentOp]
  );

  // --- MODE 4: GRADIENT (2D Loss Contour — Gradient Descent step-by-step) ---
  const [lr, setLr] = useState<number>(0.35);
  const [gradStep, setGradStep] = useState<number>(0);
  const [ball, setBall] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const minX = (cols - 1) * 0.65;
  const minY = (rows - 1) * 0.65;
  const lossVal = (x: number, y: number) =>
    Number((Math.pow(x - minX, 2) + Math.pow(y - minY, 2)).toFixed(2));
  const currentLoss = lossVal(ball.x, ball.y);
  const gradSolved = mode === "gradient" && currentLoss < 0.25;

  const stepGradient = () => {
    const gx = 2 * (ball.x - minX);
    const gy = 2 * (ball.y - minY);
    const nx = Math.max(0, Math.min(cols - 1, ball.x - lr * gx));
    const ny = Math.max(0, Math.min(rows - 1, ball.y - lr * gy));
    setBall({ x: nx, y: ny });
    setGradStep((s) => s + 1);
    if (lossVal(nx, ny) < 0.25) {
      try {
        confetti({ particleCount: 40, spread: 55, origin: { y: 0.75 } });
      } catch {
        // ignore
      }
    }
  };

  const resetAll = () => {
    if (mode === "bits") setBits(Array(cols).fill(0));
    if (mode === "path") {
      setPos(startPos);
      setVisited([`${startPos[0]},${startPos[1]}`]);
      setCrashed(false);
      setPathMsg((data.startHint as string) || "Mulai ulang dari titik awal.");
    }
    if (mode === "matrix") setActiveOpIdx(0);
    if (mode === "gradient") {
      setBall({ x: 0.5, y: 0.5 });
      setGradStep(0);
    }
  };

  return (
    <div className="rounded-card bg-surface-50 border border-line overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#1E1914] to-[#2B231C] text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Lab Interaktif • Grid Quest
            </span>
          </div>
          <h3 className="text-base font-bold mt-0.5">{featureTitle}</h3>
          <p className="text-xs text-white/75">{tagline}</p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* MODE: BITS */}
        {mode === "bits" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white border border-line">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Misi {bitTargetIdx + 1}/{targets.length}
                </div>
                <div className="text-sm font-bold text-ink-900">
                  Nyalakan saklar bit agar total = <span className="text-orange-600">{currentBitTarget.label}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-ink-500">Nilai Saat Ini</div>
                <div className={cn("text-2xl font-mono font-bold", bitSolved ? "text-green-600" : "text-ink-900")}>
                  {bitSum}{" "}
                  <span className="text-xs text-ink-500">
                    (0x{bitSum.toString(16).toUpperCase().padStart(2, "0")})
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {bits.map((b, i) => {
                const weight = Math.pow(2, cols - 1 - i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      const next = [...bits];
                      next[i] = b ? 0 : 1;
                      setBits(next);
                      const nextSum = next.reduce((acc, v, idx) => acc + (v ? Math.pow(2, cols - 1 - idx) : 0), 0);
                      if (nextSum === currentBitTarget.value) {
                        try {
                          confetti({ particleCount: 40, spread: 55, origin: { y: 0.75 } });
                        } catch {
                          // ignore
                        }
                      }
                    }}
                    className={cn(
                      "p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer",
                      b
                        ? "bg-orange-500 border-orange-600 text-white shadow-md scale-[1.02]"
                        : "bg-white border-line text-ink-700 hover:border-orange-300"
                    )}
                  >
                    <span className="text-[10px] font-mono opacity-80">{weight}</span>
                    <span className="text-xl font-mono font-bold">{b}</span>
                    <span className="text-[10px]">{b ? "ON" : "OFF"}</span>
                  </button>
                );
              })}
            </div>

            {bitSolved && (
              <div className="p-3 rounded-xl bg-green-50 border border-green-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-green-800">
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <span>
                    Tepat! Biner <code className="font-mono">{bits.join("")}</code> = {bitSum} desimal.
                  </span>
                </div>
                {bitTargetIdx + 1 < targets.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setBitTargetIdx((i) => i + 1);
                      setBits(Array(cols).fill(0));
                    }}
                    className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition"
                  >
                    Misi Berikutnya →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* MODE: PATH */}
        {mode === "path" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7">
              <div
                className="grid gap-1.5 p-3 rounded-xl bg-[#141210] border border-white/10"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: rows }).map((_, r) =>
                  Array.from({ length: cols }).map((__, c) => {
                    const key = `${r},${c}`;
                    const isPlayer = pos[0] === r && pos[1] === c;
                    const isGoal = goalPos[0] === r && goalPos[1] === c;
                    const isWall = walls.has(key);
                    const isHazard = hazards.has(key);
                    const isVisited = visited.includes(key);
                    const cellLabel = labels[key];

                    return (
                      <div
                        key={key}
                        className={cn(
                          "aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-mono font-bold transition-all select-none border",
                          isPlayer && !crashed && "bg-orange-500 text-white border-orange-300 shadow-lg scale-105",
                          isPlayer && crashed && "bg-red-600 text-white border-red-300",
                          !isPlayer && isGoal && "bg-emerald-500/20 text-emerald-300 border-emerald-400/60",
                          !isPlayer && isWall && "bg-white/10 text-white/30 border-white/10",
                          !isPlayer && isHazard && "bg-red-500/15 text-red-300 border-red-500/40",
                          !isPlayer && !isGoal && !isWall && !isHazard && isVisited && "bg-orange-500/15 text-orange-200 border-orange-500/30",
                          !isPlayer && !isGoal && !isWall && !isHazard && !isVisited && "bg-white/5 text-white/50 border-white/5"
                        )}
                      >
                        <span className="text-sm">
                          {isPlayer ? (crashed ? "💥" : "🤖") : isGoal ? "🏁" : isWall ? "🧱" : isHazard ? "💣" : isVisited ? "•" : ""}
                        </span>
                        {cellLabel && (
                          <span className="text-[9px] truncate max-w-full px-0.5 opacity-80">
                            {cellLabel}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div
                className={cn(
                  "p-3 rounded-xl border text-xs leading-relaxed",
                  pathSolved
                    ? "bg-green-50 border-green-200 text-green-900"
                    : crashed
                    ? "bg-red-50 border-red-200 text-red-900"
                    : "bg-white border-line text-ink-700"
                )}
              >
                <div className="font-bold mb-0.5">
                  {pathSolved ? "Misi Selesai!" : crashed ? "Terkena Jebakan!" : "Status Navigasi"}
                </div>
                <p>{pathMsg}</p>
                <div className="mt-1.5 text-[11px] font-mono text-ink-500">
                  Langkah dikunjungi: {visited.length} sel
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-line flex flex-col items-center gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Kontrol Arah
                </div>
                <button
                  type="button"
                  onClick={() => move(-1, 0)}
                  className="w-11 h-11 rounded-lg bg-surface-100 hover:bg-orange-500 hover:text-white border border-line flex items-center justify-center transition"
                  aria-label="Atas"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => move(0, -1)}
                    className="w-11 h-11 rounded-lg bg-surface-100 hover:bg-orange-500 hover:text-white border border-line flex items-center justify-center transition"
                    aria-label="Kiri"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(1, 0)}
                    className="w-11 h-11 rounded-lg bg-surface-100 hover:bg-orange-500 hover:text-white border border-line flex items-center justify-center transition"
                    aria-label="Bawah"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(0, 1)}
                    className="w-11 h-11 rounded-lg bg-surface-100 hover:bg-orange-500 hover:text-white border border-line flex items-center justify-center transition"
                    aria-label="Kanan"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE: MATRIX (NumPy Slicing / Broadcasting) */}
        {mode === "matrix" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ops.map((op, i) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setActiveOpIdx(i)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold border transition",
                    activeOpIdx === i
                      ? "bg-orange-500 text-white border-orange-600"
                      : "bg-white text-ink-700 border-line hover:border-orange-300"
                  )}
                >
                  {op.label}
                </button>
              ))}
            </div>

            {currentOp && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-6">
                  <div
                    className="grid gap-1.5 p-3 rounded-xl bg-[#141210]"
                    style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                  >
                    {Array.from({ length: rows }).map((_, r) =>
                      Array.from({ length: cols }).map((__, c) => {
                        const isActive = activeSet.has(`${r},${c}`);
                        const val = r * cols + c + 1;
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={cn(
                              "aspect-square rounded-lg flex flex-col items-center justify-center font-mono text-sm font-bold border transition-all",
                              isActive
                                ? "bg-orange-500 text-white border-orange-300 scale-105 shadow-md"
                                : "bg-white/5 text-white/45 border-white/10"
                            )}
                          >
                            <span>{val}</span>
                            <span className="text-[9px] opacity-70">[{r},{c}]</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
                <div className="md:col-span-6 space-y-2.5">
                  <pre className="p-3 rounded-xl bg-[#141210] text-emerald-300 font-mono text-xs overflow-x-auto">
                    {currentOp.code}
                  </pre>
                  <div className="p-3 rounded-xl bg-white border border-line text-xs text-ink-700 leading-relaxed">
                    <div className="font-bold text-ink-900 mb-1 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-orange-500" />
                      Penjelasan Operasi
                    </div>
                    {currentOp.insight}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE: GRADIENT (2D Loss Surface) */}
        {mode === "gradient" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7">
              <div
                className="grid gap-1 p-3 rounded-xl bg-[#141210]"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: rows }).map((_, r) =>
                  Array.from({ length: cols }).map((__, c) => {
                    const d = lossVal(c, r);
                    const isBall = Math.round(ball.x) === c && Math.round(ball.y) === r;
                    const isMin = Math.round(minX) === c && Math.round(minY) === r;
                    const bgOpacity = Math.max(0.08, Math.min(0.6, d / 16));
                    return (
                      <div
                        key={`${r}-${c}`}
                        className={cn(
                          "aspect-square rounded-md flex items-center justify-center text-xs font-mono border transition",
                          isBall
                            ? "bg-orange-500 text-white border-white font-bold scale-110 shadow-lg"
                            : isMin
                            ? "bg-emerald-500/30 text-emerald-300 border-emerald-400"
                            : "text-white/50 border-white/5"
                        )}
                        style={
                          !isBall && !isMin
                            ? { backgroundColor: `rgba(238, 131, 58, ${bgOpacity})` }
                            : undefined
                        }
                      >
                        {isBall ? "●" : isMin ? "★" : d.toFixed(0)}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div className="p-3 rounded-xl bg-white border border-line space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-ink-800">Learning Rate (α)</span>
                  <span className="font-mono font-bold text-orange-600">{lr.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1.15}
                  step={0.05}
                  value={lr}
                  onChange={(e) => setLr(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
                <p className="text-[11px] text-ink-500">
                  {lr < 0.15
                    ? "Terlalu kecil: turunnya sangat lambat."
                    : lr > 0.9
                    ? "Terlalu besar! Bola bisa memantul/overshoot melewati lembah!"
                    : "Zona ideal: konvergen mulus menuju titik minimum (★)."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border border-line flex items-center justify-between text-xs">
                <div>
                  <div className="text-ink-500">Iterasi</div>
                  <div className="font-mono font-bold text-ink-900">Step #{gradStep}</div>
                </div>
                <div className="text-right">
                  <div className="text-ink-500">Loss saat ini</div>
                  <div className={cn("font-mono font-bold text-base", gradSolved ? "text-green-600" : "text-orange-600")}>
                    {currentLoss.toFixed(2)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={stepGradient}
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {gradSolved ? "Konvergen! (Lembah Tercapai)" : "Ambil 1 Langkah Gradient"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
