"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Calendar,
  Award,
  FolderGit2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  RUST_CAPSTONES,
  RUST_CAPSTONE_REQUIREMENTS,
  RUST_SCHEDULE,
  RUST_RESOURCES,
  RUST_EXPERT_CHECKLIST,
} from "@/data/rust-course";

const DONE_CHECKLIST_KEY = "archforge_rust_expert_checklist_v1";

/**
 * Pelengkap NON-DUPLIKAT di bawah silabus tunggal Track B — Rust:
 * 3 Capstone, Jadwal 24 Minggu + Sumber Resmi, dan Checklist Expert (12 butir).
 * Seluruh Level 0–10 & project bertahapnya sudah menyatu di dalam modul B1–B6.
 */
export function RustExtrasPanel() {
  const [checkedExpert, setCheckedExpert] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<"capstone" | "schedule" | "checklist">("capstone");

  useEffect(() => {
    try {
      const c = window.localStorage.getItem(DONE_CHECKLIST_KEY);
      if (c) setCheckedExpert(JSON.parse(c));
    } catch {
      // ignore
    }
  }, []);

  const toggleChecklist = (idx: number) => {
    setCheckedExpert((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        window.localStorage.setItem(DONE_CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const checkedCount = Object.values(checkedExpert).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {[
          { id: "capstone" as const, label: "3 Pilihan Capstone (4 Minggu)", icon: FolderGit2 },
          { id: "schedule" as const, label: "Jadwal 24 Minggu & Sumber Resmi", icon: Calendar },
          { id: "checklist" as const, label: `Checklist Menuju Expert (${checkedCount}/12)`, icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition border",
                activeTab === tab.id
                  ? "bg-ink-900 text-white border-ink-900"
                  : "bg-surface-50 text-ink-700 border-line hover:bg-surface-100"
              )}
            >
              <Icon className="w-3.5 h-3.5 text-orange-400" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "capstone" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RUST_CAPSTONES.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-surface-50 border border-line space-y-2">
                <h3 className="text-sm font-bold text-ink-900">{c.title}</h3>
                <div className="text-xs text-ink-600">
                  <strong>Skill:</strong> {c.skills}
                </div>
                <div className="text-xs text-ink-700">
                  <strong>Hasil akhir:</strong> {c.result}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-line space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-800">
              Syarat Umum Semua Capstone
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-ink-700">
              {RUST_CAPSTONE_REQUIREMENTS.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeTab === "schedule" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 p-4 rounded-2xl bg-surface-50 border border-line space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-800">
              Jadwal 24 Minggu (10 jam/minggu)
            </h3>
            <p className="text-[11px] text-ink-500">
              3 jam konsep & latihan • 6 jam project • 1 jam review & catatan.
            </p>
            <div className="divide-y divide-line text-xs">
              {RUST_SCHEDULE.map((row) => (
                <div key={row.week} className="py-1.5 flex items-center justify-between">
                  <span className="font-mono font-bold text-ink-800">Minggu {row.week}</span>
                  <span className="text-ink-600">{row.level}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-line space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-800">
              Sumber Belajar Resmi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {RUST_RESOURCES.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-surface-50 border border-line hover:border-orange-400 transition block"
                >
                  <div className="text-xs font-bold text-ink-900 flex items-center justify-between gap-1">
                    <span className="truncate">{res.title}</span>
                    <ExternalLink className="w-3 h-3 text-ink-400 flex-shrink-0" />
                  </div>
                  <p className="text-[11px] text-ink-500">{res.desc}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "checklist" && (
        <div className="p-4 rounded-2xl bg-surface-50 border border-line space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-600">
              Tandai hanya jika kamu bisa menjelaskan & mendemonstrasikannya tanpa melihat catatan.
            </p>
            <span className="font-mono font-bold text-sm text-orange-600">
              {checkedCount}/{RUST_EXPERT_CHECKLIST.length}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-500 transition-all"
              style={{ width: `${Math.round((checkedCount / RUST_EXPERT_CHECKLIST.length) * 100)}%` }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {RUST_EXPERT_CHECKLIST.map((item, idx) => (
              <label
                key={idx}
                className={cn(
                  "flex items-start gap-2.5 p-2.5 rounded-xl border bg-white text-xs cursor-pointer transition",
                  checkedExpert[idx] ? "border-green-300 bg-green-50/40" : "border-line hover:border-orange-300"
                )}
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedExpert[idx])}
                  onChange={() => toggleChecklist(idx)}
                  className="accent-orange-500 mt-0.5"
                />
                <span className={checkedExpert[idx] ? "text-green-900 font-semibold" : "text-ink-800"}>
                  {item}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
