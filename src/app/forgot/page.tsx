import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, KeyRound, Sparkles } from "lucide-react";

export default function ForgotPasswordPage() {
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

      <div className="relative z-10 w-full max-w-[420px] p-6 sm:p-8 rounded-shell glass-shell border border-white/20 shadow-2xl text-white space-y-5 af-page-enter">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-400/35 flex items-center justify-center">
            <KeyRound className="w-6 h-6 text-orange-300" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Reset Kata Sandi</h1>
          <p className="text-xs text-white/70 leading-relaxed">
            Pengiriman email reset otomatis belum diaktifkan pada mode belajar ini.
            Kamu bisa langsung membuat akun baru atau menggunakan <strong>Masuk Cepat (Demo)</strong> untuk melanjutkan belajar.
          </p>
        </div>

        <div className="space-y-2.5">
          <Link
            href="/login"
            className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-glow transition"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            <span>Kembali ke Halaman Masuk</span>
          </Link>
          <Link
            href="/register"
            className="w-full py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <span>Buat Akun Baru</span>
          </Link>
        </div>

        <div className="text-center">
          <Link href="/tracks" className="text-xs text-white/55 hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lanjut belajar tanpa login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
