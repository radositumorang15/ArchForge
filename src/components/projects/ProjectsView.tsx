"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  GitBranch,
  Search,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RawProject, RawTrack } from "@/lib/content-store";
import type { ProjectBlueprint } from "@/data/project-blueprints";
import { ProjectCityView } from "@/components/interactive/meta/ProjectCityView";

type ProjectWithBlueprint = RawProject & { blueprint?: ProjectBlueprint | null };

interface ExistingSubmission {
  project_id: string;
  repo_url: string;
  demo_url: string | null;
  rubric_self: Record<string, boolean> | null;
  status: string;
}

interface ProjectsViewProps {
  initialSubmissions?: ExistingSubmission[];
  projects: ProjectWithBlueprint[];
  tracks: Array<Pick<RawTrack, "id" | "code">>;
  trackEmblems: Record<string, string>;
}

export function ProjectsView({
  initialSubmissions = [],
  projects,
  tracks,
  trackEmblems,
}: ProjectsViewProps) {
  const trackMap = new Map(tracks.map((t) => [t.id, t]));
  const subMap = new Map(initialSubmissions.map((s) => [s.project_id, s]));

  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [repoUrls, setRepoUrls] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialSubmissions.map((s) => [s.project_id, s.repo_url]))
  );
  const [demoUrls, setDemoUrls] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialSubmissions.filter((s) => s.demo_url).map((s) => [s.project_id, s.demo_url!])
    )
  );
  const [rubricChecks, setRubricChecks] = useState<Record<string, Record<string, boolean>>>(() =>
    Object.fromEntries(initialSubmissions.map((s) => [s.project_id, s.rubric_self || {}]))
  );
  const [savedIds, setSavedIds] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialSubmissions.map((s) => [s.project_id, s.status]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [copiedCi, setCopiedCi] = useState<string | null>(null);
  const [openBlueprint, setOpenBlueprint] = useState<Record<string, boolean>>({});
  const [copiedStarter, setCopiedStarter] = useState<string | null>(null);

  const getTierLabel = (tier: number) => {
    if (tier === 1) return "Dasar (P1)";
    if (tier === 2) return "Menengah (P2)";
    if (tier === 3) return "Capstone (P3)";
    return "Lintas Track";
  };

  const filteredProjects = projects.filter((p) => {
    const matchTier =
      selectedTier === "all" ||
      (selectedTier === "1" && p.tier === 1) ||
      (selectedTier === "2" && p.tier === 2) ||
      (selectedTier === "3" && p.tier === 3) ||
      (selectedTier === "cross" && !p.track);
    const q = searchQuery.toLowerCase();
    const matchQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.brief.toLowerCase().includes(q) ||
      p.stack.some((s) => s.toLowerCase().includes(q));
    return matchTier && matchQuery;
  });

  const handleToggleRubric = (projectId: string, item: string) => {
    setRubricChecks((prev) => ({
      ...prev,
      [projectId]: {
        ...(prev[projectId] || {}),
        [item]: !prev[projectId]?.[item],
      },
    }));
  };

  const handleCopyCi = async (projectId: string, stack: string[]) => {
    const isPython = stack.some((s) => s.toLowerCase().includes("python"));
    const isRust = stack.some((s) => s.toLowerCase().includes("rust"));
    const yaml = isPython
      ? `name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: '3.12'\n      - run: pip install pytest && pytest`
      : isRust
      ? `name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: dtolnay/rust-toolchain@stable\n      - run: cargo test`
      : `name: CI\non: [push, pull_request]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: echo "Tambahkan perintah build/test stack Anda"`;
    try {
      await navigator.clipboard.writeText(yaml);
      setCopiedCi(projectId);
      setTimeout(() => setCopiedCi(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (projectId: string, e: React.FormEvent) => {
    e.preventDefault();
    const repoUrl = (repoUrls[projectId] || "").trim();
    const demoUrl = (demoUrls[projectId] || "").trim();
    if (!repoUrl) return;

    setSavingId(projectId);
    setFeedback((prev) => ({ ...prev, [projectId]: "" }));

    try {
      const res = await fetch("/api/projects/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          repoUrl,
          demoUrl,
          rubricSelf: rubricChecks[projectId] || {},
          status: "submitted",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback((prev) => ({
          ...prev,
          [projectId]: data.error || "Gagal menyimpan proyek.",
        }));
      } else {
        setSavedIds((prev) => ({ ...prev, [projectId]: "submitted" }));
        setFeedback((prev) => ({
          ...prev,
          [projectId]: "Tersimpan ke database & tampil di Portofolio!",
        }));
      }
    } catch {
      setFeedback((prev) => ({
        ...prev,
        [projectId]: "Gagal terhubung ke server.",
      }));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-line">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">
              Proyek & Tugas Portofolio
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold border border-orange-500/20">
              {projects.length} Proyek Kurikulum
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Kerjakan proyek secara lokal, cek rubrik mandiri, salin template CI GitHub Actions, lalu kumpulkan tautan repositori.
          </p>
        </div>
      </div>

      {/* Kota Proyek Skyline */}
      <ProjectCityView
        projects={projects}
        completedIds={new Set(Object.keys(savedIds))}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Semua Tingkat" },
            { id: "1", label: "Dasar (P1)" },
            { id: "2", label: "Menengah (P2)" },
            { id: "3", label: "Capstone (P3)" },
            { id: "cross", label: "Lintas Track" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTier(t.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition",
                selectedTier === t.id
                  ? "bg-ink-900 text-white shadow-sm"
                  : "bg-surface-100 text-ink-600 hover:bg-surface-200 hover:text-ink-900"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari proyek atau stack..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-50 border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredProjects.map((proj) => {
          const trackId = proj.track || proj.tracks?.[0] || "arsitek";
          const trackInfo = trackMap.get(trackId);
          const meta = { emblem: trackEmblems[trackId] || "/assets/3d/emblem/emblem-architect@2x.webp" };
          const status = savedIds[proj.id] || subMap.get(proj.id)?.status;
          const checks = rubricChecks[proj.id] || {};

          return (
            <div
              key={proj.id}
              className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 text-[11px] font-bold uppercase tracking-wider">
                    {trackInfo ? `Track ${trackInfo.code}` : "Capstone Lintas Track"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-ink-400 font-mono">±{proj.estHours}j</span>
                    <span className="px-2 py-0.5 rounded bg-surface-200 text-ink-700 text-[11px] font-medium">
                      {getTierLabel(proj.tier)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-2 border border-white/10 flex-shrink-0">
                    <Image src={meta.emblem} alt={proj.title} width={36} height={36} className="object-contain" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink-900">{proj.title}</h3>
                    <p className="text-xs text-ink-600 mt-1 leading-relaxed">{proj.brief}</p>
                  </div>
                </div>

                {/* Stack & CI Copy */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {proj.stack.map((st) => (
                      <span
                        key={st}
                        className="px-2 py-0.5 rounded bg-white border border-line text-[10px] font-mono text-ink-600"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCi(proj.id, proj.stack)}
                    className="text-[11px] font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
                  >
                    {copiedCi === proj.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCi === proj.id ? "YAML Tersalin" : "Salin CI Workflow"}</span>
                  </button>
                </div>

                {/* Acceptance Criteria & Rubric */}
                <div className="p-3 rounded-xl bg-white border border-line space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-ink-700">
                      Kriteria Lulus & Rubrik Penilaian
                    </div>
                    {proj.tier >= 4 && (
                      <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-700 text-[10px] font-bold">
                        Capstone Lintas Track
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1 text-xs text-ink-600">
                    {proj.acceptanceCriteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                  {Array.isArray(proj.rubric) && proj.rubric.length > 0 && (
                    <div className="pt-1.5 border-t border-line/70 flex flex-wrap gap-1.5">
                      {proj.rubric.map((r, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-full bg-surface-100 text-ink-600 text-[10px] font-semibold border border-line"
                        >
                          Rubrik: {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* In-app Step-by-Step Blueprint */}
                {proj.blueprint && (
                  <div className="rounded-xl border border-orange-200 bg-orange-50/50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenBlueprint((prev) => ({ ...prev, [proj.id]: !prev[proj.id] }))
                      }
                      className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-orange-800 hover:bg-orange-100/60 transition"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Panduan Langkah-demi-Langkah & Kode Awal
                      </span>
                      {openBlueprint[proj.id] ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {openBlueprint[proj.id] && (
                      <div className="p-3 pt-1 space-y-2.5 text-xs text-ink-700 border-t border-orange-200/70">
                        <div>
                          <div className="font-bold text-[11px] text-ink-800 mb-1">Struktur Folder:</div>
                          <pre className="p-2 rounded-lg bg-[#141210] text-white/85 font-mono text-[11px] overflow-x-auto">
                            {proj.blueprint.folderTree}
                          </pre>
                        </div>
                        <div>
                          <div className="font-bold text-[11px] text-ink-800 mb-1">Milestone Pengerjaan:</div>
                          <ol className="list-decimal pl-4 space-y-1">
                            {proj.blueprint.milestones.map((m, idx) => (
                              <li key={idx}>{m}</li>
                            ))}
                          </ol>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-[11px] text-ink-800">Kode Awal:</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(proj.blueprint!.starterSnippet).catch(() => {});
                                setCopiedStarter(proj.id);
                                setTimeout(() => setCopiedStarter(null), 1500);
                              }}
                              className="text-[11px] font-semibold text-orange-700 hover:underline inline-flex items-center gap-1"
                            >
                              {copiedStarter === proj.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              {copiedStarter === proj.id ? "Tersalin" : "Salin Kode"}
                            </button>
                          </div>
                          <pre className="p-2 rounded-lg bg-[#141210] text-orange-200 font-mono text-[11px] overflow-x-auto">
                            {proj.blueprint.starterSnippet}
                          </pre>
                        </div>
                        <div className="text-[11px] text-ink-600">
                          <strong>Perintah tes:</strong>{" "}
                          <code className="px-1.5 py-0.5 rounded bg-white border border-line font-mono">
                            {proj.blueprint.testCommand}
                          </code>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Self Rubric Checklist */}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-ink-700">Checklist Rubrik Mandiri:</div>
                  {proj.rubric.map((r) => (
                    <label key={r} className="flex items-center gap-2 text-xs text-ink-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(checks[r])}
                        onChange={() => handleToggleRubric(proj.id, r)}
                        className="accent-orange-500"
                      />
                      <span>{r}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submission Form */}
              <form onSubmit={(e) => handleSubmit(proj.id, e)} className="pt-3 border-t border-line space-y-2">
                <div className="relative">
                  <GitBranch className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
                  <input
                    type="url"
                    required
                    value={repoUrls[proj.id] || ""}
                    onChange={(e) => setRepoUrls({ ...repoUrls, [proj.id]: e.target.value })}
                    placeholder="https://github.com/username/project"
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <ExternalLink className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-400" />
                    <input
                      type="url"
                      value={demoUrls[proj.id] || ""}
                      onChange={(e) => setDemoUrls({ ...demoUrls, [proj.id]: e.target.value })}
                      placeholder="URL demo / tangkapan layar (opsional)"
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-white border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingId === proj.id}
                    className="px-4 h-9 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs transition shadow-sm whitespace-nowrap inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {savingId === proj.id && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>{status ? "Perbarui" : "Kumpulkan"}</span>
                  </button>
                </div>
                {feedback[proj.id] && (
                  <p className="text-[11px] font-semibold text-green-700">{feedback[proj.id]}</p>
                )}
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
