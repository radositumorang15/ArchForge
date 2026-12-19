"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Clock, ArrowRight, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { loadEditorPreferences } from "@/lib/user-preferences";

const DAY_PLANS = [
  [
    { time: "10 menit", title: "Review Kartu FSRS", desc: "Ulangi konsep jatuh tempo agar tidak lupa.", tag: "SRS", href: "/review" },
    { time: "25 menit", title: "Fondasi Komputasi / Python A1", desc: "Pelajari konsep inti dengan analogi & kuis interaktif.", tag: "Lesson", href: "/learn/python/a1-dasar/python-var-tipe-01" },
    { time: "15 menit", title: "1 Soal DSA Pemula", desc: "Jalankan Python langsung di browser via Pyodide.", tag: "DSA", href: "/practice" },
  ],
  [
    { time: "10 menit", title: "Review Kartu FSRS", desc: "Cek kartu yang ditandai Lagi / Sulit kemarin.", tag: "SRS", href: "/review" },
    { time: "30 menit", title: "Rust: Ownership & Borrowing", desc: "Pahami visualisasi Stack vs Heap & aturan pinjam.", tag: "Lesson", href: "/learn/rust/b2-inti-rust/rust-ownership-01" },
    { time: "20 menit", title: "Eksplorasi Simulator Arsitektur", desc: "Coba skenario URL Shortener & uji lonjakan 10×.", tag: "System Design", href: "/system-design/url-shortener" },
  ],
  [
    { time: "15 menit", title: "Mock Interview Singkat", desc: "Latih alur klarifikasi, arsitektur, dan trade-off.", tag: "Interview", href: "/interview" },
    { time: "30 menit", title: "Kerjakan Proyek Track", desc: "Cicil kriteria penerimaan dan tes otomatis lokal.", tag: "Proyek", href: "/projects" },
  ],
];

export function ScheduleView() {
  const [selectedOffset, setSelectedOffset] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(45);

  useEffect(() => {
    setDailyGoal(loadEditorPreferences().dailyGoalMinutes);
  }, []);

  const days = useMemo(() => {
    const names = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const base = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return {
        offset: i,
        label: names[d.getDay()],
        dateNum: d.getDate(),
        month: d.toLocaleDateString("id-ID", { month: "short" }),
      };
    });
  }, []);

  const plan = DAY_PLANS[selectedOffset % DAY_PLANS.length];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-line">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">
            Jadwal Belajar Harian
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Rutinitas konsisten: review FSRS singkat, 1 materi mendalam, lalu praktik nyata.
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-900 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto">
          <Flame className="w-4 h-4 text-orange-500 fill-current" />
          <span>Target: {dailyGoal} Menit / Hari</span>
        </div>
      </div>

      {/* Real 7-day strip */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => (
          <button
            key={d.offset}
            type="button"
            onClick={() => setSelectedOffset(d.offset)}
            className={cn(
              "p-3 rounded-2xl flex flex-col items-center justify-center transition border",
              d.offset === selectedOffset
                ? "bg-orange-500 text-white border-orange-600 shadow-glow font-bold"
                : "bg-surface-50 hover:bg-surface-100 border-line text-ink-700"
            )}
          >
            <span className="text-[11px] uppercase tracking-wider">{d.label}</span>
            <span className="text-sm font-mono mt-0.5">{d.dateNum}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {plan.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-surface-50 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-orange-500/40 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-white text-ink-700 text-[10px] font-bold uppercase border border-line">
                  {item.tag}
                </span>
                <span className="text-xs font-mono text-ink-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  <span>{item.time}</span>
                </span>
              </div>
              <h3 className="text-sm font-bold text-ink-900">{item.title}</h3>
              <p className="text-xs text-ink-500">{item.desc}</p>
            </div>

            <Link
              href={item.href}
              className="px-4 py-1.5 rounded-full bg-ink-900 hover:bg-black text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition self-end sm:self-auto"
            >
              <span>Mulai</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
