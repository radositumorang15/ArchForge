"use client";

import React, { useState } from "react";
import { Sparkles, RotateCcw, SlidersHorizontal, CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LivePreviewPayload } from "@/types/interactive";

interface LivePreviewEngineProps {
  featureTitle: string;
  tagline: string;
  payload: LivePreviewPayload;
}

export function LivePreviewEngine({
  featureTitle,
  tagline,
  payload,
}: LivePreviewEngineProps) {
  const { controls, preset, explanation } = payload;

  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(controls.map((c) => [c.id, c.defaultValue]))
  );

  const reset = () => {
    setValues(Object.fromEntries(controls.map((c) => [c.id, c.defaultValue])));
  };

  const getVal = (id: string, fallback = 0) => values[id] ?? fallback;

  const renderPreview = () => {
    switch (preset) {
      case "ieee754": {
        const a = getVal("a", 0.1);
        const b = getVal("b", 0.2);
        const sum = a + b;
        const expected = Number((a + b).toFixed(4));
        const hasDrift = Math.abs(sum - expected) > 1e-16 && String(sum).length > 8;
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white space-y-3 font-mono text-xs">
            <div className="text-white/60">IEEE-754 Float64 Live Evaluator</div>
            <div className="text-base font-bold text-orange-300">
              {a} + {b} === {sum.toPrecision(17)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-white/50">Perbandingan == {expected}</div>
                <div className={cn("font-bold mt-0.5", hasDrift ? "text-red-400" : "text-emerald-400")}>
                  {sum === expected ? "true" : "false (drift biner!)"}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-white/50">Solusi Aman (Integer Sen)</div>
                <div className="font-bold text-emerald-300 mt-0.5">
                  ({Math.round(a * 100)} + {Math.round(b * 100)}) / 100 = {((Math.round(a * 100) + Math.round(b * 100)) / 100).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        );
      }

      case "big-o": {
        const n = getVal("n", 100);
        const bars = [
          { label: "O(1)", ops: 1, color: "bg-emerald-500" },
          { label: "O(log n)", ops: Math.max(1, Math.round(Math.log2(n))), color: "bg-teal-500" },
          { label: "O(n)", ops: n, color: "bg-blue-500" },
          { label: "O(n log n)", ops: Math.round(n * Math.log2(Math.max(2, n))), color: "bg-orange-500" },
          { label: "O(n²)", ops: n * n, color: "bg-red-500" },
        ];
        const maxOps = Math.max(...bars.map((b) => b.ops), 1);
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white space-y-2.5">
            <div className="text-xs font-mono text-white/60">
              Estimasi Operasi pada n = <span className="text-orange-400 font-bold">{n.toLocaleString()}</span>
            </div>
            {bars.map((b) => {
              const pct = Math.max(4, Math.min(100, Math.round((Math.log10(b.ops + 1) / Math.log10(maxOps + 1)) * 100)));
              return (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="font-bold">{b.label}</span>
                    <span className="text-white/75">{b.ops.toLocaleString()} ops</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-300", b.color)} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      case "capacity": {
        const dauM = getVal("dau", 5); // juta
        const reqPerUser = getVal("req", 20);
        const payloadKb = getVal("kb", 8);
        const qps = Math.round((dauM * 1_000_000 * reqPerUser) / 86400);
        const peakQps = qps * 3;
        const bwMbps = Number(((peakQps * payloadKb * 8) / 1024).toFixed(1));
        const dailyGb = Number(((dauM * 1_000_000 * reqPerUser * payloadKb) / (1024 * 1024)).toFixed(1));
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white grid grid-cols-2 gap-3 font-mono">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Avg QPS</div>
              <div className="text-lg font-bold text-orange-400">{qps.toLocaleString()}/s</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Peak QPS (3×)</div>
              <div className="text-lg font-bold text-red-400">{peakQps.toLocaleString()}/s</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Peak Bandwidth</div>
              <div className="text-lg font-bold text-blue-300">{bwMbps.toLocaleString()} Mbps</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Storage / Hari</div>
              <div className="text-lg font-bold text-emerald-300">{dailyGb.toLocaleString()} GB</div>
            </div>
          </div>
        );
      }

      case "sharding": {
        const shards = getVal("shards", 4);
        const vnodes = getVal("vnodes", 8);
        const remapModulo = Math.round(((shards) / (shards + 1)) * 100);
        const remapConsistent = Math.round((1 / (shards + 1)) * 100);
        const balanceScore = Math.min(99, Math.round(68 + Math.log2(vnodes + 1) * 7.5));
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white space-y-3">
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: shards }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 min-w-[68px] p-2.5 rounded-lg bg-orange-500/15 border border-orange-500/40 text-center"
                >
                  <div className="text-[10px] text-orange-300 font-mono">Shard #{i + 1}</div>
                  <div className="text-xs font-bold mt-0.5">{vnodes} vnodes</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/30">
                <div className="text-[10px] text-red-200">Hash Modulo +1 node</div>
                <div className="font-bold text-red-300">~{remapModulo}% pindah</div>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
                <div className="text-[10px] text-emerald-200">Consistent Hash</div>
                <div className="font-bold text-emerald-300">~{remapConsistent}% pindah</div>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-500/15 border border-blue-500/30">
                <div className="text-[10px] text-blue-200">Merata (Balance)</div>
                <div className="font-bold text-blue-300">{balanceScore}%</div>
              </div>
            </div>
          </div>
        );
      }

      case "caching": {
        const hitRate = getVal("hit", 85);
        const ttl = getVal("ttl", 60);
        const dbLoad = 100 - hitRate;
        const p95Ms = Math.round((hitRate / 100) * 4 + (dbLoad / 100) * 140);
        const staleRisk = ttl > 300 ? "Tinggi" : ttl > 60 ? "Sedang" : "Rendah";
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white grid grid-cols-3 gap-2.5 font-mono text-xs">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Beban ke DB</div>
              <div className={cn("text-lg font-bold", dbLoad > 35 ? "text-red-400" : "text-emerald-400")}>
                {dbLoad}%
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Est. Latensi p95</div>
              <div className={cn("text-lg font-bold", p95Ms > 50 ? "text-orange-400" : "text-emerald-400")}>
                {p95Ms} ms
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Risiko Data Basi</div>
              <div className={cn("text-lg font-bold", staleRisk === "Tinggi" ? "text-red-400" : "text-blue-300")}>
                {staleRisk}
              </div>
            </div>
          </div>
        );
      }

      case "nfr-tradeoff": {
        const consistency = getVal("consistency", 70);
        const budget = getVal("budget", 60);
        const latencyMs = Math.round(15 + consistency * 1.4 - budget * 0.45);
        const availability = Math.min(99.99, Number((99.0 + budget * 0.015 - consistency * 0.006).toFixed(2)));
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white space-y-3 font-mono text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-white/50">Est. Write Latency</div>
                <div className={cn("text-lg font-bold", latencyMs > 100 ? "text-red-400" : "text-emerald-400")}>
                  {Math.max(8, latencyMs)} ms
                </div>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-white/50">Target Availability</div>
                <div className="text-lg font-bold text-orange-300">{availability}%</div>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-[11px] text-orange-100 font-sans">
              {consistency > 80 && budget < 50
                ? "⚠️ Konsistensi kuat dengan budget rendah menyebabkan latensi tinggi & risiko bottleneck."
                : "✓ Trade-off seimbang untuk sistem produksi. Dokumentasikan keputusan ini dalam ADR!"}
            </div>
          </div>
        );
      }

      case "ml-threshold": {
        const thresh = getVal("threshold", 50) / 100;
        const precision = Math.min(99, Math.round(52 + thresh * 46));
        const recall = Math.max(15, Math.round(98 - thresh * 68));
        const f1 = Math.round((2 * precision * recall) / (precision + recall));
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white grid grid-cols-3 gap-2.5 font-mono text-xs">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Precision</div>
              <div className="text-lg font-bold text-blue-300">{precision}%</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">Recall</div>
              <div className="text-lg font-bold text-orange-400">{recall}%</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50">F1-Score</div>
              <div className="text-lg font-bold text-emerald-400">{f1}%</div>
            </div>
          </div>
        );
      }

      case "cv-kernel": {
        const modeVal = getVal("kernel", 1);
        const kernels = [
          { name: "Identity (Asli)", m: [0, 0, 0, 0, 1, 0, 0, 0, 0], filter: "none" },
          { name: "Box Blur (Halus)", m: [1, 1, 1, 1, 1, 1, 1, 1, 1], filter: "blur(2.5px)" },
          { name: "Sharpen (Tajam)", m: [0, -1, 0, -1, 5, -1, 0, -1, 0], filter: "contrast(1.6) saturate(1.2)" },
          { name: "Edge Detect (Tepi)", m: [-1, -1, -1, -1, 8, -1, -1, -1, -1], filter: "grayscale(1) contrast(2.8) invert(1)" },
        ];
        const k = kernels[Math.min(kernels.length - 1, Math.max(0, Math.round(modeVal)))];
        return (
          <div className="p-4 rounded-xl bg-[#141210] text-white grid grid-cols-2 gap-4 items-center">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-orange-300">{k.name}</div>
              <div className="grid grid-cols-3 gap-1 w-28">
                {k.m.map((v, i) => (
                  <div key={i} className="p-1.5 rounded bg-white/10 text-center font-mono text-xs font-bold">
                    {v}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="w-24 h-24 rounded-xl bg-gradient-to-tr from-orange-500 via-amber-300 to-teal-500 border border-white/20 flex items-center justify-center font-bold text-2xl text-[#141210] transition-all"
                style={{ filter: k.filter }}
              >
                AF
              </div>
              <span className="text-[10px] text-white/60">Output Konvolusi 3×3</span>
            </div>
          </div>
        );
      }

      case "ui-card":
      case "flutter-layout":
      case "design-tokens":
      case "visual-hierarchy":
      case "platform-compare":
      case "a11y-vision":
      default: {
        const pad = getVal("padding", 16);
        const radius = getVal("radius", 16);
        const contrast = getVal("contrast", 85);
        const fontSize = getVal("fontSize", 14);
        const platform = getVal("platform", 0);
        const isPass = contrast >= 70 && pad >= 12 && fontSize >= 14;
        return (
          <div className="p-4 rounded-xl bg-surface-100 border border-line space-y-3">
            <div
              className="bg-white border border-line shadow-sm transition-all"
              style={{
                padding: `${pad}px`,
                borderRadius: `${radius}px`,
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className="font-bold"
                  style={{
                    fontSize: `${Math.max(12, fontSize + 2)}px`,
                    color: `rgba(26, 22, 18, ${Math.max(0.25, contrast / 100)})`,
                  }}
                >
                  {preset === "platform-compare"
                    ? platform >= 1
                      ? "iOS Cupertino Card"
                      : "Android Material 3 Card"
                    : "Preview Komponen Live"}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-700 text-[10px] font-bold">
                  {pad}px / r:{radius}
                </span>
              </div>
              <p
                style={{
                  fontSize: `${fontSize}px`,
                  color: `rgba(45, 38, 32, ${Math.max(0.2, (contrast - 10) / 100)})`,
                }}
              >
                Geser slider di kiri untuk melihat langsung dampak padding, radius, skala huruf, dan kontras terhadap kenyamanan baca.
              </p>
              <div className="mt-3 flex justify-end">
                <span
                  className="px-3.5 py-1.5 text-xs font-bold text-white transition-all"
                  style={{
                    borderRadius: `${Math.min(radius, 99)}px`,
                    backgroundColor: platform >= 1 ? "#007AFF" : "#EE833A",
                  }}
                >
                  Aksi Utama
                </span>
              </div>
            </div>
            <div
              className={cn(
                "px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2",
                isPass ? "bg-green-50 text-green-800 border border-green-200" : "bg-amber-50 text-amber-800 border border-amber-200"
              )}
            >
              {isPass ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span>Lolos kriteria ergonomis & kontras WCAG AA!</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Periksa lagi padding (≥12px), ukuran huruf (≥14px), atau kontras (≥70%).</span>
                </>
              )}
            </div>
          </div>
        );
      }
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
              Lab Interaktif • Live Preview
            </span>
          </div>
          <h3 className="text-base font-bold mt-0.5">{featureTitle}</h3>
          <p className="text-xs text-white/75">{tagline}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Controls */}
        <div className="md:col-span-5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
            Parameter Eksperimen
          </div>
          {controls.map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-white border border-line space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-800">{c.label}</span>
                <span className="font-mono font-bold text-orange-600">
                  {getVal(c.id, c.defaultValue)}
                  {c.unit || ""}
                </span>
              </div>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={getVal(c.id, c.defaultValue)}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                }
                className="w-full accent-orange-500"
              />
            </div>
          ))}
        </div>

        {/* Live Output */}
        <div className="md:col-span-7 space-y-3">
          {renderPreview()}
          <div className="p-3 rounded-xl bg-white border border-line text-xs text-ink-600 leading-relaxed">
            <strong className="text-ink-900">Inti Konsep:</strong> {explanation}
          </div>
        </div>
      </div>
    </div>
  );
}
