"use client";

import React from "react";

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

/** Lightweight SVG progress ring matching DESIGN.md §7.5 */
export function ProgressRing({
  percent,
  size = 56,
  strokeWidth = 6,
  label,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const gradId = `af-ring-${size}-${strokeWidth}`;

  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EE833A" />
            <stop offset="100%" stopColor="#F67455" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E9E9E7"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className="absolute text-[11px] font-bold font-mono text-ink-900">
        {label ?? `${clamped}%`}
      </span>
    </div>
  );
}

interface ActivityHeatmapProps {
  /** ISO timestamps of recent submissions or completed activities */
  activityDates: string[];
  streakDays?: number;
}

/** 7×5 (35-day) habit heatmap matching DESIGN.md §8 */
export function ActivityHeatmap({ activityDates, streakDays = 0 }: ActivityHeatmapProps) {
  const counts = new Map<string, number>();
  for (const iso of activityDates) {
    if (!iso) continue;
    const key = iso.slice(0, 10);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const today = new Date();
  const cells: Array<{ key: string; label: string; count: number }> = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    // Gently highlight active streak days when there are no submission rows yet
    const inferred = counts.get(key) || (i < streakDays && streakDays > 0 ? 1 : 0);
    cells.push({ key, label, count: inferred });
  }

  const cellColor = (n: number) => {
    if (n <= 0) return "bg-surface-100 border-line";
    if (n === 1) return "bg-orange-200 border-orange-300";
    if (n <= 3) return "bg-orange-400 border-orange-500";
    return "bg-orange-700 border-orange-800";
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((c) => (
          <div
            key={c.key}
            title={`${c.label}: ${c.count} aktivitas`}
            className={`aspect-square rounded-[4px] border transition-colors ${cellColor(c.count)}`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-ink-500">
        <span>35 hari terakhir</span>
        <div className="flex items-center gap-1">
          <span>Sedikit</span>
          <span className="w-2.5 h-2.5 rounded-[2px] bg-surface-100 border border-line" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-orange-200" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-orange-400" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-orange-700" />
          <span>Banyak</span>
        </div>
      </div>
    </div>
  );
}

interface RadarItem {
  label: string;
  value: number; // 0..100
}

/** SVG mastery / weakness radar chart matching DESIGN.md §8 */
export function WeaknessRadar({ items }: { items: RadarItem[] }) {
  const safe = items.slice(0, 6);
  if (safe.length < 3) return null;

  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 72;
  const n = safe.length;

  const point = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.33, 0.66, 1];
  const polyPoints = safe
    .map((item, i) => point(i, Math.max(0.08, Math.min(1, item.value / 100))).join(","))
    .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[230px] h-auto">
        {rings.map((r) => (
          <polygon
            key={r}
            points={safe.map((_, i) => point(i, r).join(",")).join(" ")}
            fill="none"
            stroke="#E5E5E3"
            strokeWidth={1}
          />
        ))}
        {safe.map((_, i) => {
          const [x, y] = point(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#E5E5E3" strokeWidth={1} />;
        })}
        <polygon
          points={polyPoints}
          fill="rgba(238, 131, 58, 0.22)"
          stroke="#EE833A"
          strokeWidth={2}
        />
        {safe.map((item, i) => {
          const [px, py] = point(i, Math.max(0.08, Math.min(1, item.value / 100)));
          const [lx, ly] = point(i, 1.28);
          return (
            <g key={item.label}>
              <circle cx={px} cy={py} r={3} fill="#EE833A" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-ink-600 text-[9.5px] font-semibold"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
