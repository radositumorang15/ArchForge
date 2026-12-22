"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, Sparkles, Eye, EyeOff } from "lucide-react";

function sanitizeRedirect(from: string | null): string {
  if (!from || !from.startsWith("/") || from.startsWith("//")) {
    return "/dashboard";
  }
  if (from === "/login" || from === "/register") {
    return "/dashboard";
  }
  return from;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = sanitizeRedirect(searchParams.get("from"));
  const registerHref =
    nextPath !== "/dashboard" ? `/register?from=${encodeURIComponent(nextPath)}` : "/register";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk. Periksa kembali email & kata sandi.");
      }

      window.location.assign(nextPath);
    } catch (err: any) {
      setError(err.message || "Tidak dapat menghubungi server.");
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDemo: true }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk demo.");
      }

      window.location.assign(nextPath);
    } catch (err: any) {
      setError(err.message || "Tidak dapat menghubungi server.");
      setDemoLoading(false);
    }
  };

  const busy = loading || demoLoading;

  return (
    <div className="relative z-10 w-full max-w-[420px] p-6 sm:p-8 rounded-shell glass-shell border border-white/20 shadow-2xl text-white space-y-5 af-page-enter">
      <div className="flex flex-col items-center text-center space-y-2">
        <Link href="/" className="w-14 h-14 relative mb-1 block">
          <Image
            src="/assets/3d/logo/logo-mark-3d.webp"
            alt="ArchForge Logo"
            width={56}
            height={56}
            className="object-contain drop-shadow"
          />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-white">Masuk ke ArchForge</h1>
        <p className="text-xs text-white/65">
          Simpan progres, streak harian, kartu review FSRS, dan portofolio proyekmu.
        </p>
      </div>

      {/* 1-Click Demo Button */}
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={busy}
        className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-glow transition disabled:opacity-60"
      >
        <Sparkles className="w-4 h-4 fill-current" />
        <span>{demoLoading ? "Membuka akun demo..." : "Masuk Cepat sebagai Rado (Demo)"}</span>
      </button>

      <div className="flex items-center gap-3">
        <div className="h-px bg-white/10 flex-1" />
        <span className="text-[11px] text-white/45 uppercase tracking-wider">atau akun terdaftar</span>
        <div className="h-px bg-white/10 flex-1" />
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/20 border border-red-400/40 text-xs text-red-100"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="login-email" className="text-xs font-medium text-white/85">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full h-10 pl-10 pr-3 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-medium text-white/85">
              Kata Sandi
            </label>
            <Link href="/forgot" className="text-[11px] text-orange-300 hover:underline">
              Lupa sandi?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full h-10 pl-10 pr-10 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
              className="absolute right-3 top-2.5 p-0.5 text-white/45 hover:text-white transition"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-full bg-white text-ink-900 hover:bg-white/90 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          <span>{loading ? "Memproses..." : "Masuk"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="space-y-2 text-center text-xs text-white/65">
        <div>
          Belum punya akun?{" "}
          <Link href={registerHref} className="text-orange-300 font-semibold hover:underline">
            Daftar Sekarang
          </Link>
        </div>
        <div>
          <Link href="/tracks" className="text-white/50 hover:text-white/80 underline-offset-2 hover:underline">
            Lanjut jelajahi materi tanpa login →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 bg-bg-0">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <Image
          src="/assets/3d/bg/bg-auth.webp"
          alt="ArchForge Auth Background"
          fill
          priority
          sizes="100vw"
          decoding="async"
          className="object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-0 via-transparent to-bg-0/60" />
      </div>
      <Suspense fallback={<div className="relative z-10 w-full max-w-[420px] h-[480px] rounded-shell glass-shell" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
