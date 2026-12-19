"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Copy,
  Check,
  BookOpen,
  Calendar,
  Award,
  ArrowRight,
  FolderGit2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  RUST_LEVELS,
  RUST_CAPSTONES,
  RUST_CAPSTONE_REQUIREMENTS,
  RUST_SCHEDULE,
  RUST_RESOURCES,
  RUST_EXPERT_CHECKLIST,
} from "@/data/rust-course";

const DONE_LEVELS_KEY = "archforge_rust_done_levels_v1";
const DONE_CHECKLIST_KEY = "archforge_rust_expert_checklist_v1";

export function RustCourseView() {
  const [openLevel, setOpenLevel] = useState<number | null>(0);
  const [doneLevels, setDoneLevels] = useState<Record<number, boolean>>({});
  const [checkedExpert, setCheckedExpert] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"levels" | "capstone" | "schedule" | "checklist">("levels");

  useEffect(() => {
    try {
      const l = window.localStorage.getItem(DONE_LEVELS_KEY);
      if (l) setDoneLevels(JSON.parse(l));
      const c = window.localStorage.getItem(DONE_CHECKLIST_KEY);
      if (c) setCheckedExpert(JSON.parse(c));
    } catch {
      // ignore
    }
  }, []);

  const toggleLevelDone = (lvl: number) => {
    setDoneLevels((prev) => {
      const next = { ...prev, [lvl]: !prev[lvl] };
      try {
        window.localStorage.setItem(DONE_LEVELS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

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

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const completedLevelsCount = Object.values(doneLevels).filter(Boolean).length;
  const totalProjects = RUST_LEVELS.reduce((acc, l) => acc + l.projects.length, 0);
  const checkedCount = Object.values(checkedExpert).filter(Boolean).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1E1914] to-[#342318] text-white border border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-black/30 border border-white/10 p-2 flex items-center justify-center flex-shrink-0">
            <Image
              src="/assets/3d/emblem/emblem-rust@2x.webp"
              alt="Rust Course"
              width={48}
              height={48}
              className="object-contain"
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30">
              Project-Based • ±6 Bulan (10 jam/minggu)
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Course Rust: Rookie sampai Expert
            </h1>
            <p className="text-xs sm:text-sm text-white/70 max-w-xl">
              {RUST_LEVELS.length} level (0–10), {totalProjects} project bertahap, dan 3 capstone.
              Pola tiap level: <strong>konsep → latihan kecil → project → kriteria lulus</strong>.
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right flex-shrink-0">
          <div className="text-xs text-white/60">Progres Level</div>
          <div className="text-2xl font-bold font-mono text-orange-400">
            {completedLevelsCount}/{RUST_LEVELS.length}
          </div>
          <Link
            href="/tracks/rust"
            className="text-[11px] font-semibold text-white/80 hover:text-orange-300 underline inline-flex items-center gap-1 mt-1"
          >
            <span>Lihat Track B Interaktif</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {[
          { id: "levels" as const, label: `Level 0–10 (${totalProjects} Project)`, icon: BookOpen },
          { id: "capstone" as const, label: "3 Capstone", icon: FolderGit2 },
          { id: "schedule" as const, label: "Jadwal 24 Minggu & Sumber", icon: Calendar },
          { id: "checklist" as const, label: `Checklist Expert (${checkedCount}/12)`, icon: Award },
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

      {/* TAB 1: LEVELS 0-10 */}
      {activeTab === "levels" && (
        <div className="space-y-3">
          {RUST_LEVELS.map((lvl) => {
            const isOpen = openLevel === lvl.level;
            const isDone = Boolean(doneLevels[lvl.level]);
            return (
              <div
                key={lvl.level}
                className={cn(
                  "rounded-2xl border bg-white overflow-hidden transition",
                  isDone ? "border-green-300" : isOpen ? "border-orange-400 shadow-card" : "border-line"
                )}
              >
                <div
                  onClick={() => setOpenLevel(isOpen ? null : lvl.level)}
                  className="p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-surface-50 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "w-10 h-10 rounded-xl font-mono font-bold text-sm flex items-center justify-center flex-shrink-0",
                        isDone
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-500/10 text-orange-700"
                      )}
                    >
                      L{lvl.level}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm sm:text-base text-ink-900 flex flex-wrap items-center gap-2">
                        <span>{lvl.title}</span>
                        <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-surface-100 text-ink-600">
                          {lvl.duration}
                        </span>
                        <span className="text-[11px] font-normal text-ink-400">
                          • {lvl.projects.length} project
                        </span>
                      </div>
                      <p className="text-xs text-ink-500 truncate max-w-xl">{lvl.goal}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLevelDone(lvl.level);
                      }}
                      className={cn(
                        "px-3 py-1 rounded-full text-[11px] font-bold border transition inline-flex items-center gap-1",
                        isDone
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-white text-ink-600 border-line hover:border-green-500"
                      )}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? "Lulus" : "Tandai Lulus"}</span>
                    </button>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-ink-400" /> : <ChevronDown className="w-4 h-4 text-ink-400" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="p-5 pt-3 border-t border-line bg-surface-50/60 space-y-5 text-xs sm:text-[13px]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <div className="font-bold text-ink-900 uppercase text-[11px] tracking-wider">Materi Inti</div>
                        <ul className="list-disc pl-4 space-y-1 text-ink-700 leading-relaxed">
                          {lvl.topics.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="font-bold text-ink-900 uppercase text-[11px] tracking-wider">Latihan Wajib</div>
                          <ul className="list-disc pl-4 space-y-1 text-ink-700 leading-relaxed">
                            {lvl.exercises.map((ex, i) => <li key={i}>{ex}</li>)}
                          </ul>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {lvl.resources.map((r) => (
                            <a
                              key={r.url}
                              href={r.url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-full bg-white border border-line hover:border-orange-400 text-[11px] font-semibold text-ink-700 inline-flex items-center gap-1"
                            >
                              {r.label} <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                          {lvl.archforgeLessonHref && (
                            <Link
                              href={lvl.archforgeLessonHref}
                              className="px-2.5 py-1 rounded-full bg-orange-500 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              Buka Materi Interaktif <ArrowRight className="w-3 h-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Projects */}
                    <div className="space-y-3">
                      <div className="font-bold text-ink-900 uppercase text-[11px] tracking-wider">
                        Project Level {lvl.level}
                      </div>
                      {lvl.projects.map((p) => (
                        <div key={p.id} className="p-4 rounded-xl bg-white border border-line space-y-2.5">
                          <div className="font-bold text-sm text-ink-900">{p.title}</div>
                          <p className="text-xs text-ink-600 leading-relaxed">{p.summary}</p>
                          {p.command && (
                            <pre className="p-2.5 rounded-lg bg-[#141210] text-emerald-300 font-mono text-[11px] overflow-x-auto">
                              {p.command}
                            </pre>
                          )}
                          {p.folderTree && (
                            <pre className="p-2.5 rounded-lg bg-[#141210] text-white/85 font-mono text-[11px] overflow-x-auto">
                              {p.folderTree}
                            </pre>
                          )}
                          {p.starterSnippet && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-ink-700">Kode Awal:</span>
                                <button
                                  type="button"
                                  onClick={() => copyText(p.id, p.starterSnippet!)}
                                  className="text-orange-600 font-semibold inline-flex items-center gap-1 hover:underline"
                                >
                                  {copiedId === p.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                  {copiedId === p.id ? "Tersalin" : "Salin"}
                                </button>
                              </div>
                              <pre className="p-2.5 rounded-lg bg-[#141210] text-orange-200 font-mono text-[11px] overflow-x-auto">
                                {p.starterSnippet}
                              </pre>
                            </div>
                          )}
                          <ol className="list-decimal pl-4 space-y-1 text-xs text-ink-700">
                            {p.milestones.map((m, i) => <li key={i}>{m}</li>)}
                          </ol>
                          <div className="p-2.5 rounded-lg bg-green-50 border border-green-200 text-[11px] text-green-900">
                            <strong>Kriteria lulus:</strong> {p.passCriteria}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CAPSTONES */}
      {activeTab === "capstone" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RUST_CAPSTONES.map((c) => (
              <div key={c.id} className="p-5 rounded-2xl bg-surface-50 border border-line space-y-2.5">
                <h3 className="text-base font-bold text-ink-900">{c.title}</h3>
                <div className="text-xs text-ink-600">
                  <strong>Skill:</strong> {c.skills}
                </div>
                <div className="text-xs text-ink-700">
                  <strong>Hasil akhir:</strong> {c.result}
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-white border border-line space-y-3">
            <h3 className="text-sm font-bold text-ink-900">Syarat Umum Semua Capstone (4 Minggu)</h3>
            <ul className="space-y-1.5 text-xs text-ink-700">
              {RUST_CAPSTONE_REQUIREMENTS.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-500 pt-1">
              <strong>Lulus jika:</strong> orang lain bisa clone repo, menjalankan satu perintah, dan melihat sistem bekerja.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: SCHEDULE & RESOURCES */}
      {activeTab === "schedule" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
            <h3 className="text-sm font-bold text-ink-900">Jadwal 24 Minggu (10 jam/minggu)</h3>
            <p className="text-xs text-ink-500">
              3 jam baca & latihan konsep • 6 jam mengerjakan project • 1 jam review & catatan.
            </p>
            <div className="divide-y divide-line text-xs">
              {RUST_SCHEDULE.map((row) => (
                <div key={row.week} className="py-2 flex items-center justify-between">
                  <span className="font-mono font-bold text-ink-800">Minggu {row.week}</span>
                  <span className="text-ink-600">{row.level}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-line space-y-3">
            <h3 className="text-sm font-bold text-ink-900">Sumber Belajar Utama</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {RUST_RESOURCES.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-surface-50 border border-line hover:border-orange-400 transition space-y-0.5 block"
                >
                  <div className="text-xs font-bold text-ink-900 flex items-center justify-between gap-1">
                    <span className="truncate">{res.title}</span>
                    <ExternalLink className="w-3 h-3 text-ink-400 flex-shrink-0" />
                  </div>
                  <p className="text-[11px] text-ink-500 leading-relaxed">{res.desc}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXPERT CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-ink-900">Checklist Menuju Expert Rust</h3>
              <p className="text-xs text-ink-500">
                Tandai hanya jika kamu bisa menjelaskan dan mendemonstrasikannya tanpa melihat catatan.
              </p>
            </div>
            <span className="font-mono font-bold text-lg text-orange-600">
              {checkedCount}/{RUST_EXPERT_CHECKLIST.length}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-500 transition-all"
              style={{ width: `${Math.round((checkedCount / RUST_EXPERT_CHECKLIST.length) * 100)}%` }}
            />
          </div>
          <div className="space-y-2">
            {RUST_EXPERT_CHECKLIST.map((item, idx) => (
              <label
                key={idx}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-xl border bg-white text-xs sm:text-[13px] cursor-pointer transition",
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
