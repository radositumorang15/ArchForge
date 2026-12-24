"use client";

import React, { useState, useEffect } from "react";
import { Play, ArrowRight, Activity, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FlowSimulatorPayload } from "@/types/interactive";

interface FlowSimulatorEngineProps {
  featureTitle: string;
  tagline: string;
  payload: FlowSimulatorPayload;
}

export function FlowSimulatorEngine({
  featureTitle,
  tagline,
  payload,
}: FlowSimulatorEngineProps) {
  const modes = payload.modes || [];
  const [modeIdx, setModeIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [running, setRunning] = useState(true);

  const mode = modes[modeIdx] || modes[0];
  const path = mode?.activePath || [];

  useEffect(() => {
    setActiveStep(0);
    setRunning(true);
  }, [modeIdx]);

  useEffect(() => {
    if (!running || path.length <= 1) return;
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % path.length);
    }, 950);
    return () => clearInterval(t);
  }, [running, path.length]);

  if (!mode) return null;
  const activeNodeId = path[activeStep];
  const downSet = new Set(mode.downNodeIds || []);

  return (
    <div className="p-4 sm:p-5 rounded-card bg-surface-50 border border-line space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-ink-900">{featureTitle}</h3>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                Flow Simulator
              </span>
            </div>
            <p className="text-[11px] text-ink-500">{tagline}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveStep(0);
            setRunning(true);
          }}
          className="px-3.5 py-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Kirim Ulang Paket</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {modes.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setModeIdx(i)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-bold border transition",
              modeIdx === i
                ? "bg-ink-900 text-white border-ink-900 shadow-sm"
                : "bg-white text-ink-700 border-line hover:border-orange-400"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Animated Node Flow Strip */}
      <div className="p-4 rounded-2xl bg-white border border-line overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {payload.nodes.map((node, i) => {
            const isDown = downSet.has(node.id);
            const isDropped = mode.droppedAtNodeId === node.id && activeNodeId === node.id;
            const isActive = activeNodeId === node.id && !isDown;
            const inPath = path.includes(node.id);

            return (
              <React.Fragment key={node.id}>
                {i > 0 && (
                  <ArrowRight
                    className={cn(
                      "w-4 h-4 flex-shrink-0 transition-colors",
                      inPath ? "text-orange-500" : "text-ink-300"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "relative px-3.5 py-2.5 rounded-xl border-2 min-w-[116px] text-center transition-all",
                    isDown
                      ? "bg-red-50 border-red-400 text-red-700 opacity-75"
                      : isDropped
                      ? "bg-amber-50 border-amber-500 text-amber-900 shadow-md scale-[1.03]"
                      : isActive
                      ? "bg-orange-50 border-orange-500 text-ink-900 shadow-md scale-[1.03]"
                      : inPath
                      ? "bg-surface-50 border-line text-ink-800"
                      : "bg-surface-50/50 border-dashed border-line text-ink-400"
                  )}
                >
                  {isActive && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[9px] font-bold whitespace-nowrap shadow">
                      {mode.packetLabel}
                    </span>
                  )}
                  {isDropped && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-bold whitespace-nowrap shadow">
                      DROP / GAGAL
                    </span>
                  )}
                  <div className="text-xs font-bold">{node.label}</div>
                  {node.sublabel && (
                    <div className="text-[10px] text-ink-500 mt-0.5">{node.sublabel}</div>
                  )}
                  {isDown && (
                    <div className="text-[9px] font-bold text-red-600 mt-0.5 uppercase">OFFLINE</div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Metrics & Explanation */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {mode.metrics.map((met, i) => (
          <div
            key={i}
            className="p-2.5 rounded-xl bg-white border border-line flex items-center justify-between gap-2 text-xs"
          >
            <span className="text-ink-500">{met.label}</span>
            <span
              className={cn(
                "font-mono font-bold inline-flex items-center gap-1",
                met.tone === "bad"
                  ? "text-red-600"
                  : met.tone === "warn"
                  ? "text-amber-600"
                  : "text-emerald-700"
              )}
            >
              {met.tone === "bad" ? (
                <AlertTriangle className="w-3 h-3" />
              ) : (
                <CheckCircle2 className="w-3 h-3" />
              )}
              {met.value}
            </span>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-xl bg-orange-50/80 border border-orange-200 text-xs text-orange-950 leading-relaxed">
        <strong>Yang terjadi:</strong> {mode.explanation}
      </div>
    </div>
  );
}
