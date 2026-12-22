"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, User, Eye, EyeOff, CheckCircle2 } from "lucide-react";

function sanitizeRedirect(from: string | null): string {
  if (!from || !from.startsWith("/") || from.startsWith("//")) {
    return "/dashboard";
  }
  if (from === "/login" || from === "/register") {
    return "/dashboard";
  }
  return from;
}

function RegisterForm() {
  const searchParams = useSearchParams();
  const nextPath = sanitizeRedirect(searchParams.get("from"));
  const loginHref =
    nextPath !== "/dashboard" ? `/login?from=${encodeURIComponent(nextPath)}` : "/login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordValid = password.length >= 6;
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!passwordValid) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal mendaftar akun baru.");
      }

      window.location.assign(nextPath);
    } catch (err: any) {
      setError(err.message || "Tidak dapat menghubungi server.");
      setLoading(false);
    }
  };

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
        <h1 className="text-2xl font-bold tracking-tight text-white">Buat Akun Baru</h1>
        <p className="text-xs text-white/65">
          Mulai belajar coding dari nol hingga sistem terdistribusi dan portofolio proyek.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/20 border border-red-400/40 text-xs text-red-100"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-3.5">
        <div className="space-y-1">
          <label htmlFor="reg-name" className="text-xs font-medium text-white/85">
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Rani Pratama"
              className="w-full h-10 pl-10 pr-3 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="reg-email" className="text-xs font-medium text-white/85">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="reg-email"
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
          <label htmlFor="reg-password" className="text-xs font-medium text-white/85">
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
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
          {password.length > 0 && (
            <p className={`text-[11px] flex items-center gap-1 ${passwordValid ? "text-emerald-300" : "text-orange-200"}`}>
              <CheckCircle2 className="w-3 h-3" />
              {passwordValid ? "Panjang kata sandi cukup." : "Minimal 6 karakter."}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="reg-confirm" className="text-xs font-medium text-white/85">
            Ulangi Kata Sandi
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi"
              className="w-full h-10 pl-10 pr-3 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>
          {confirmPassword.length > 0 && !passwordsMatch && (
            <p className="text-[11px] text-red-200">Kata sandi belum cocok.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-glow transition disabled:opacity-50 mt-1"
        >
          <span>{loading ? "Membuat akun..." : "Daftar Akun"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="space-y-2 text-center text-xs text-white/65">
        <div>
          Sudah punya akun?{" "}
          <Link href={loginHref} className="text-orange-300 font-semibold hover:underline">
            Masuk Sekarang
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

export default function RegisterPage() {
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
      <Suspense fallback={<div className="relative z-10 w-full max-w-[420px] h-[540px] rounded-shell glass-shell" />}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
