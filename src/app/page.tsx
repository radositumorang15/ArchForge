import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  MessageSquare,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { getAllTracksSummaryFromDb, getCurriculumStatsFromDb } from "@/lib/content-db";
import { getSession } from "@/lib/auth";

export default async function LandingPage() {
  const [tracks, stats, session] = await Promise.all([
    getAllTracksSummaryFromDb(),
    getCurriculumStatsFromDb(),
    getSession(),
  ]);

  const toTarget = (dest: string) =>
    session ? dest : `/login?from=${encodeURIComponent(dest)}`;

  return (
    <div className="min-h-screen w-full relative bg-bg-0 text-white selection:bg-orange-500/30">
      {/* 3D Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <Image
          src="/assets/3d/bg/bg-landing.webp"
          alt="ArchForge Landing Background"
          fill
          priority
          className="object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-0 via-transparent to-bg-0/60" />
      </div>

      {/* Navigation Header */}
      <header className="relative z-20 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 relative">
            <Image
              src="/assets/3d/logo/logo-mark-3d.webp"
              alt="ArchForge Logo"
              width={36}
              height={36}
              className="object-contain drop-shadow"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            ArchForge
            <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
              v1.0
            </span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href={toTarget("/tracks")}
            className="hidden sm:inline text-xs sm:text-sm font-semibold text-white/80 hover:text-white transition"
          >
            Kurikulum
          </Link>
          <Link
            href={session ? "/dashboard" : "/login"}
            className="text-xs sm:text-sm font-semibold text-white/80 hover:text-white transition"
          >
            {session ? "Dashboard" : "Masuk"}
          </Link>
          <Link
            href={session ? "/dashboard" : "/register"}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-semibold text-xs sm:text-sm shadow-glow transition flex items-center gap-2"
          >
            <span>{session ? "Lanjut Belajar" : "Mulai Gratis"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Satu Jalur: Dari Nol Sampai Siap System Design & Interview</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.15]">
              Belajar Coding, Arsitektur Sistem & Live Interview.
            </h1>

            <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed">
              Platform belajar interaktif berbahasa Indonesia mencakup <strong>15 track</strong> dari{" "}
              <strong>Python, Rust, Kotlin, Flutter, Web, Database, DevOps, hingga Cyber Security</strong>{" "}
              — lengkap dengan eksekusi kode live 4 bahasa, 126 simulasi visual interaktif, simulator
              System Design, dan pengulangan berjarak (FSRS).
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={toTarget("/tracks/fondasi")}
                className="px-7 py-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold text-sm shadow-glow transition flex items-center gap-2"
              >
                <span>Mulai dari Nol</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={toTarget("/practice")}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 backdrop-blur transition flex items-center gap-2"
              >
                <Code2 className="w-4 h-4 text-orange-400" />
                <span>Coba Bank Soal DSA</span>
              </Link>
            </div>

            {/* Real Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-xs text-white/75">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span>{stats.tracks} Track • {stats.modules} Modul</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span>{stats.lessons} Materi Lengkap</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span>{stats.exercises} Soal Interaktif</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span>{stats.scenarios} Skenario SD</span>
              </div>
            </div>
          </div>

          {/* Right Track Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative p-6 rounded-shell glass-shell border border-white/20 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span className="font-semibold text-orange-400">Jalur Belajar Terkurasi</span>
                <span>{stats.tracks} Track Tersedia</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {tracks.slice(0, 4).map((trk) => (
                  <Link
                    key={trk.id}
                    href={toTarget(`/tracks/${trk.slug}`)}
                    className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 transition group text-left flex flex-col items-center text-center space-y-2"
                  >
                    <div className="w-16 h-16 relative">
                      <Image
                        src={trk.emblem}
                        alt={trk.title}
                        width={64}
                        height={64}
                        className="object-contain drop-shadow"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-orange-400 transition truncate">
                        Track {trk.code}
                      </div>
                      <div className="text-[10px] text-white/60 truncate max-w-[130px]">
                        {trk.lessonsCount} Lesson • {trk.exercisesCount} Soal
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-xs text-orange-300 flex items-center justify-between">
                <span>Siap merancang arsitektur di kanvas?</span>
                <Link
                  href={toTarget("/system-design")}
                  className="font-bold underline text-white hover:text-orange-200 whitespace-nowrap ml-2"
                >
                  Buka &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
          <div className="p-6 rounded-card bg-white/[0.04] border border-white/10 backdrop-blur space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Pyodide Nyata & 6 Tipe Soal
            </h3>
            <p className="text-xs text-white/65 leading-relaxed">
              Jalankan kode Python asli langsung di browser lewat Web Worker (Pyodide) lengkap dengan tes visible + hidden, ditambah kuis MCQ, isi rumpang, Parsons, dan prediksi UI.
            </p>
          </div>

          <div className="p-6 rounded-card bg-white/[0.04] border border-white/10 backdrop-blur space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Kanvas Simulator React Flow
            </h3>
            <p className="text-xs text-white/65 leading-relaxed">
              Seret node Load Balancer, Redis Cache, DB Primary/Replica, Queue, dan hubungkan jalurnya. Uji lonjakan trafik 10×, cold cache, matikan node, lalu simpan Mini-ADR.
            </p>
          </div>

          <div className="p-6 rounded-card bg-white/[0.04] border border-white/10 backdrop-blur space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              FSRS & Ruang Interview
            </h3>
            <p className="text-xs text-white/65 leading-relaxed">
              Soal yang salah otomatis dijadwalkan ulang dengan algoritma FSRS (ts-fsrs). Latih komunikasi interview terstruktur dengan riwayat tersimpan di Neon PostgreSQL.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
