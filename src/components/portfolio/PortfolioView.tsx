"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FolderGit2,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import type { RawProject } from "@/lib/content-store";

interface PortfolioViewProps {
  user?: {
    name?: string;
    bio?: string;
    role?: string;
  } | null;
  submissions?: Array<{
    project_id: string;
    repo_url: string;
    demo_url: string | null;
    status: string;
    updated_at: string;
  }>;
  projects: Array<Pick<RawProject, "id" | "title" | "brief" | "track" | "tracks">>;
  trackEmblems: Record<string, string>;
}

// K5 (defense-in-depth): baris lama di DB bisa saja berisi URL non-https
// (mis. javascript:) dari sebelum whitelist server ada. Jangan pernah
// merendernya sebagai href; hanya https: yang ditampilkan sebagai tautan.
function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password
      ? value
      : null;
  } catch {
    return null;
  }
}

export function PortfolioView({
  user,
  submissions = [],
  projects,
  trackEmblems,
}: PortfolioViewProps) {
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-card bg-surface-50 border border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-2.5 border border-white/10 shadow-lg flex-shrink-0">
            <Image
              src="/assets/3d/logo/logo-mark-3d.webp"
              alt="ArchForge Developer"
              width={56}
              height={56}
              className="object-contain"
            />
          </div>
          <div>
            <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-700 text-xs font-bold border border-green-500/20 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Portofolio ArchForge
            </span>
            <h1 className="text-2xl font-bold text-ink-900 mt-1">
              {user?.name || "Pelajar"}
            </h1>
            <p className="text-xs text-ink-500 mt-0.5">
              {user?.bio || "Tambahkan bio di Pengaturan dan kumpulkan proyek untuk melengkapi portofolio ini."}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-ink-500">Proyek Terkumpul</div>
          <div className="text-2xl font-bold font-mono text-orange-600">
            {submissions.length} / {projects.length}
          </div>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="p-10 rounded-card bg-surface-50 border border-dashed border-line text-center space-y-3">
          <FolderGit2 className="w-10 h-10 text-ink-300 mx-auto" />
          <h2 className="text-base font-bold text-ink-900">Belum Ada Proyek Terkumpul</h2>
          <p className="text-xs text-ink-500 max-w-md mx-auto leading-relaxed">
            Kerjakan salah satu dari {projects.length} proyek bertingkat, dorong ke GitHub, lalu kumpulkan tautannya di halaman Proyek & Tugas agar otomatis tampil di portofolio ini.
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-glow transition"
          >
            <span>Lihat Daftar Proyek</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {submissions.map((sub) => {
            const proj = projectMap.get(sub.project_id);
            const repoUrl = safeHttpsUrl(sub.repo_url);
            const demoUrl = safeHttpsUrl(sub.demo_url);
            const trackId = proj?.track || proj?.tracks?.[0] || "arsitek";
            const emblem = trackEmblems[trackId] || "/assets/3d/emblem/emblem-architect@2x.webp";
            return (
              <div
                key={sub.project_id}
                className="p-5 rounded-card bg-surface-50 border border-line shadow-card space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#1E1914] to-[#2E2720] flex items-center justify-center p-2 border border-white/10 flex-shrink-0">
                      <Image src={emblem} alt={sub.project_id} width={36} height={36} className="object-contain" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-orange-600 uppercase">
                        {trackId} • {sub.status}
                      </span>
                      <h3 className="text-base font-bold text-ink-900">
                        {proj?.title || sub.project_id}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-700 text-xs font-bold inline-flex items-center gap-1 border border-green-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Terkumpul
                    </span>
                    {repoUrl && (
                    <a
                      href={repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-line text-xs font-semibold text-ink-700 hover:text-orange-600"
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>Repo</span>
                      <ExternalLink className="w-3 h-3 text-ink-400" />
                    </a>
                    )}
                    {demoUrl && (
                      <a
                        href={demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500 text-white text-xs font-semibold"
                      >
                        Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
                {proj?.brief && <p className="text-xs text-ink-600 leading-relaxed">{proj.brief}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
