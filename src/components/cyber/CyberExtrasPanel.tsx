"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Mail,
  KeyRound,
  Timer,
  Heart,
  RotateCcw,
  Server,
  AlertTriangle,
  Map,
  Route,
  GraduationCap,
  ExternalLink,
  Radio,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* 1. INBOX PHISHING LIVE (browser-only, simulated data)               */
/* ------------------------------------------------------------------ */

interface InboxMsg {
  id: string;
  from: string;
  channel: "Email" | "WhatsApp" | "SMS" | "QR";
  subject: string;
  body: string;
  phishing: boolean;
  clue: string;
}

const INBOX_POOL: InboxMsg[] = [
  { id: "m1", from: "kurir-paket (+62 812-xxxx)", channel: "WhatsApp", subject: "Resi paket kamu", body: "Kak, paketnya tertahan. Cek foto resi di file Resi_Foto.apk ya 🙏", phishing: true, clue: "Foto resi tidak pernah berbentuk file .apk — ini malware pencuri OTP." },
  { id: "m2", from: "noreply@github.com", channel: "Email", subject: "[GitHub] Login baru dari Chrome di Windows", body: "Kami mendeteksi login baru di akunmu. Jika ini kamu, abaikan email ini.", phishing: false, clue: "Domain resmi, tidak meminta password/OTP, dan tidak ada tautan mendesak." },
  { id: "m3", from: "security@bank-verifikasi-akun.xyz", channel: "Email", subject: "AKUN ANDA DIBLOKIR 10 MENIT LAGI!", body: "Segera login di tautan berikut untuk membuka blokir rekening Anda.", phishing: true, clue: "Domain .xyz tidak resmi + tekanan waktu ekstrem = ciri klasik phishing." },
  { id: "m4", from: "BANK-INFO", channel: "SMS", subject: "Kode OTP", body: "JANGAN BERIKAN kode ini kepada siapa pun termasuk petugas bank. OTP: 482913", phishing: false, clue: "SMS OTP resmi justru memperingatkan agar tidak membagikan kode." },
  { id: "m5", from: "Petugas Bank (telepon)", channel: "WhatsApp", subject: "Pembatalan transaksi Rp15.000.000", body: "Bapak/Ibu, sebutkan kode OTP yang barusan masuk agar transaksi dibatalkan.", phishing: true, clue: "Bank resmi tidak pernah meminta OTP/PIN lewat telepon atau chat." },
  { id: "m6", from: "Stiker di meja kafe", channel: "QR", subject: "Scan untuk bayar & dapat diskon 90%", body: "Stiker QR ditempel menutupi QRIS resmi kasir.", phishing: true, clue: "QR yang ditempel menimpa QR asli adalah modus quishing — bayar via kasir/QRIS resmi." },
  { id: "m7", from: "hr@perusahaanmu.co.id", channel: "Email", subject: "Jadwal rapat tim Senin 09.00", body: "Agenda rapat terlampir di kalender perusahaan. Tidak perlu login ulang.", phishing: false, clue: "Domain perusahaan sendiri, tidak meminta kredensial, isi wajar." },
  { id: "m8", from: "admin@hadiah-undian-2026.top", channel: "Email", subject: "Selamat! Anda menang iPhone 17", body: "Transfer biaya admin Rp250.000 untuk klaim hadiah sebelum hangus hari ini.", phishing: true, clue: "Hadiah yang meminta transfer biaya di muka adalah penipuan." },
];

function InboxPhishingLive() {
  const ROUND_SECONDS = 10;
  const queue = useMemo(() => {
    const arr = [...INBOX_POOL];
    // deterministic rotation per day so it's fresh but hydration-safe
    const shift = new Date().getDate() % arr.length;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, []);

  const [idx, setIdx] = useState(0);
  const [health, setHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [started, setStarted] = useState(false);
  const [feedback, setFeedback] = useState<null | { ok: boolean; clue: string }>(null);
  const [replay, setReplay] = useState<Array<{ msg: InboxMsg; choice: "aman" | "lapor" | "timeout"; ok: boolean }>>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const done = idx >= queue.length || health <= 0;
  const current = queue[idx];

  useEffect(() => {
    if (!started || done || feedback) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          // timeout counts as a wrong decision on phishing
          setHealth((h) => Math.max(0, h - (current.phishing ? 25 : 10)));
          setReplay((r) => [...r, { msg: current, choice: "timeout", ok: false }]);
          setFeedback({ ok: false, clue: `Waktu habis! ${current.clue}` });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, done, feedback, current]);

  const decide = (choice: "aman" | "lapor") => {
    if (!current || feedback) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const ok = (choice === "lapor") === current.phishing;
    if (ok) setScore((s) => s + 10 + timeLeft);
    else setHealth((h) => Math.max(0, h - 25));
    setReplay((r) => [...r, { msg: current, choice, ok }]);
    setFeedback({ ok, clue: current.clue });
  };

  const next = () => {
    setFeedback(null);
    setTimeLeft(ROUND_SECONDS);
    setIdx((i) => i + 1);
  };

  const reset = () => {
    setIdx(0);
    setHealth(100);
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setFeedback(null);
    setReplay([]);
    setStarted(true);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#1E1914] to-[#2B231C] text-white border border-white/10 overflow-hidden">
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300 inline-flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> Proyek Real-Time Level 1 • Data Simulasi
          </div>
          <h3 className="text-base font-bold">Inbox Phishing Live</h3>
          <p className="text-xs text-white/70">Pesan berdatangan — pilih Aman atau Lapor sebelum waktu habis.</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-400" />{health}%</span>
          <span className="inline-flex items-center gap-1"><Timer className="w-3.5 h-3.5 text-orange-300" />{timeLeft}s</span>
          <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-200 font-bold">Skor {score}</span>
        </div>
      </div>

      {/* System health bar */}
      <div className="h-1.5 bg-white/10">
        <div
          className={cn("h-full transition-all duration-300", health > 60 ? "bg-emerald-400" : health > 30 ? "bg-amber-400" : "bg-red-500")}
          style={{ width: `${health}%` }}
        />
      </div>

      <div className="p-5 space-y-4">
        {!started ? (
          <div className="text-center py-6 space-y-3">
            <p className="text-sm text-white/80">8 pesan, 10 detik per pesan. Setiap keputusan salah mengurangi kesehatan sistem.</p>
            <button type="button" onClick={reset} className="px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-600 text-sm font-bold transition">
              Mulai Shift Jaga Inbox
            </button>
          </div>
        ) : done ? (
          <div className="space-y-3">
            <div className={cn("p-4 rounded-xl border text-sm", health > 0 ? "bg-emerald-500/15 border-emerald-400/40" : "bg-red-500/15 border-red-400/40")}>
              <div className="font-bold">{health > 0 ? "Shift selesai — sistem selamat!" : "Sistem jebol! Terlalu banyak penipuan lolos."}</div>
              <div className="text-xs text-white/75 mt-0.5">Skor akhir {score} • Kesehatan {health}% • Benar {replay.filter((r) => r.ok).length}/{replay.length}</div>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/60">Replay Keputusan</div>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {replay.map((r, i) => (
                <div key={i} className={cn("p-2.5 rounded-lg border text-xs flex items-start gap-2", r.ok ? "bg-white/5 border-white/10" : "bg-red-500/10 border-red-400/30")}>
                  {r.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
                  <div>
                    <div className="font-semibold">{r.msg.subject} <span className="text-white/50">({r.choice})</span></div>
                    <div className="text-white/65">{r.msg.clue}</div>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={reset} className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" /> Main Lagi
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-white/60">
                <span>{current.channel} • dari <span className="font-mono text-white/85">{current.from}</span></span>
                <span>Pesan {idx + 1}/{queue.length}</span>
              </div>
              <div className="text-sm font-bold">{current.subject}</div>
              <p className="text-xs text-white/80 leading-relaxed">{current.body}</p>
            </div>

            {feedback ? (
              <div className="space-y-3">
                <div className={cn("p-3 rounded-xl border text-xs", feedback.ok ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-100" : "bg-red-500/15 border-red-400/40 text-red-100")}>
                  <strong>{feedback.ok ? "Tepat!" : "Keliru."}</strong> {feedback.clue}
                </div>
                <button type="button" onClick={next} className="px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-xs font-bold">
                  Pesan Berikutnya →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => decide("aman")} className="py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-sm font-bold inline-flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Aman
                </button>
                <button type="button" onClick={() => decide("lapor")} className="py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-sm font-bold inline-flex items-center justify-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Lapor Penipuan
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. PASSWORD STRENGTH METER (entropy, fully local)                   */
/* ------------------------------------------------------------------ */

function estimateEntropy(pw: string): number {
  if (!pw) return 0;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  let bits = pw.length * Math.log2(Math.max(pool, 1));
  // penalize common patterns
  if (/^(password|qwerty|admin|123456|sayang|bismillah)/i.test(pw)) bits *= 0.3;
  if (/(.)\1{2,}/.test(pw)) bits *= 0.8;
  if (/(1234|abcd|2024|2025|2026)/i.test(pw)) bits *= 0.85;
  return Math.round(bits);
}

function crackTimeLabel(bits: number): string {
  // assume 10^10 guesses/sec offline GPU on a fast hash
  const seconds = Math.pow(2, bits) / 1e10;
  if (seconds < 1) return "seketika";
  if (seconds < 60) return `${Math.round(seconds)} detik`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} menit`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} jam`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} hari`;
  const years = seconds / 31536000;
  if (years > 1e6) return "> 1 juta tahun";
  return `${Math.round(years).toLocaleString("id-ID")} tahun`;
}

function PasswordStrengthMeter() {
  const [pw, setPw] = useState("");
  const bits = estimateEntropy(pw);
  const level = bits < 40 ? 0 : bits < 60 ? 1 : bits < 80 ? 2 : 3;
  const labels = ["Lemah", "Sedang", "Kuat", "Sangat Kuat"];
  const colors = ["bg-red-500", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"];

  return (
    <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600 inline-flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5" /> Proyek Real-Time Level 1
        </div>
        <h3 className="text-base font-bold text-ink-900">Pengukur Kekuatan Password</h3>
        <p className="text-xs text-ink-500">Ketik password <strong>contoh</strong> (jangan password asli!). Dihitung 100% di browser, tidak dikirim ke server.</p>
      </div>
      <input
        type="text"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        placeholder="mis. kopi-hujan-sepeda-lampu-77"
        autoComplete="off"
        spellCheck={false}
        className="w-full px-4 py-2.5 rounded-xl bg-white border border-line font-mono text-sm focus:outline-none focus:border-orange-400"
      />
      <div className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cn("h-2 rounded-full transition-all", pw && i <= level ? colors[level] : "bg-surface-200")} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="p-2.5 rounded-lg bg-white border border-line">
          <div className="text-ink-500">Entropi</div>
          <div className="font-mono font-bold text-ink-900">{bits} bit</div>
        </div>
        <div className="p-2.5 rounded-lg bg-white border border-line">
          <div className="text-ink-500">Kekuatan</div>
          <div className="font-bold text-ink-900">{pw ? labels[level] : "-"}</div>
        </div>
        <div className="p-2.5 rounded-lg bg-white border border-line">
          <div className="text-ink-500">Estimasi Tebak (GPU)</div>
          <div className="font-bold text-ink-900">{pw ? crackTimeLabel(bits) : "-"}</div>
        </div>
      </div>
      <p className="text-[11px] text-ink-500">
        Tips: passphrase 4–5 kata acak (≥ 20 karakter) jauh lebih kuat dan mudah diingat daripada <code>P@ssw0rd!</code>. Tetap pakai password manager + MFA.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. STATIC REFERENCE DATA FROM KURIKULUM                             */
/* ------------------------------------------------------------------ */

const REALTIME_PROJECTS = [
  { level: 1, name: "Pengukur Kekuatan Password", live: "Skor berubah saat mengetik password contoh", learn: "Entropi, passphrase", status: "live" },
  { level: 1, name: "Inbox Phishing Live", live: "Pesan berdatangan, pilih aman atau lapor sebelum waktu habis", learn: "Ciri penipuan", status: "live" },
  { level: 1, name: "Kuis Duel", live: "Dua pemain menjawab soal yang sama", learn: "Konsep dasar", status: "soon" },
  { level: 2, name: "Monitor Integritas File", live: "Peringatan muncul saat file latihan diubah", learn: "Hashing", status: "lab" },
  { level: 2, name: "Chat Terenkripsi", live: "Bandingkan pesan asli dan isi yang lewat server", learn: "Enkripsi, pertukaran kunci", status: "lab" },
  { level: 2, name: "Pemantau Login", live: "Percobaan gagal masuk ke grafik, akun dikunci", learn: "Log, rate limit", status: "lab" },
  { level: 2, name: "Penjaga Firewall", live: "Paket berjalan, aturanmu menentukan yang lolos", learn: "Port, protokol", status: "lab" },
  { level: 3, name: "Tambal Sebelum Jebol", live: "Serangan simulasi berjalan sementara kamu memperbaiki kode", learn: "OWASP Top 10", status: "lab" },
  { level: 3, name: "API Shield", live: "Grafik request melonjak, pasang pembatas", learn: "Rate limit, otorisasi", status: "lab" },
  { level: 3, name: "Pipeline Aman", live: "Commit diperiksa tahap demi tahap", learn: "Pemindaian rahasia dan dependensi", status: "lab" },
  { level: 3, name: "Kebocoran Cloud", live: "Tagihan dan alarm naik sampai konfigurasi diperbaiki", learn: "IAM, akses publik", status: "lab" },
  { level: 4, name: "Mini SIEM", live: "Log mengalir, buat aturan peringatan", learn: "Deteksi", status: "lab" },
  { level: 4, name: "Ruang Krisis", live: "Tim membagi peran saat insiden berjalan", learn: "Respons insiden", status: "soon" },
  { level: 4, name: "Tim Merah vs Biru", live: "Satu tim memilih kartu skenario serangan, tim lain memasang pertahanan", learn: "Strategi pertahanan", status: "soon" },
  { level: 4, name: "Simulator CISO", live: "Anggaran terbatas, kejadian muncul tiap putaran", learn: "Manajemen risiko", status: "lab" },
];

const SERVER_LABS = [
  { no: 1, task: "Amankan SSH: kunci, tanpa login root dan password", tool: "OpenSSH", proof: "Login password ditolak", cmd: "PermitRootLogin no\nPasswordAuthentication no" },
  { no: 2, task: "Firewall hanya membuka port yang perlu", tool: "ufw / nftables", proof: "Pemindaian server sendiri hanya menampilkan port itu", cmd: "sudo ufw default deny incoming\nsudo ufw allow OpenSSH\nsudo ufw allow 443/tcp\nsudo ufw enable" },
  { no: 3, task: "Blokir percobaan login berulang", tool: "Fail2ban / CrowdSec", proof: "IP uji terblokir", cmd: "sudo apt install fail2ban\nsudo fail2ban-client status sshd" },
  { no: 4, task: "Update keamanan otomatis", tool: "unattended-upgrades", proof: "Log update tercatat", cmd: "sudo dpkg-reconfigure -plow unattended-upgrades" },
  { no: 5, task: "HTTPS dan header keamanan", tool: "Caddy / Nginx", proof: "Sertifikat valid, HTTP dialihkan", cmd: "header Strict-Transport-Security \"max-age=31536000\"" },
  { no: 6, task: "Container tanpa root dan bebas celah berat", tool: "Docker, Trivy", proof: "Hasil pindai bersih dari temuan kritis", cmd: "trivy image --severity HIGH,CRITICAL app:latest" },
  { no: 7, task: "Database tertutup dari internet, hak akses minimal", tool: "PostgreSQL", proof: "Koneksi dari luar gagal", cmd: "listen_addresses = 'localhost'" },
  { no: 8, task: "Backup terenkripsi dan uji pemulihan", tool: "restic", proof: "Data kembali utuh di server baru", cmd: "restic backup /srv/data\nrestic restore latest --target /tmp/restore" },
  { no: 9, task: "Monitoring dan peringatan", tool: "Prometheus, Grafana / Wazuh", proof: "Notifikasi masuk saat login gagal melonjak", cmd: "# alert: rate(ssh_failed_total[5m]) > 10" },
  { no: 10, task: "Audit hardening", tool: "Lynis", proof: "Skor naik dibanding awal", cmd: "sudo lynis audit system" },
  { no: 11, task: "Latihan insiden: akun bocor", tool: "Log dan playbook", proof: "Akses dicabut, kunci diganti, laporan selesai", cmd: "# 1) cabut sesi  2) rotasi kunci  3) cek log  4) tulis laporan" },
];

const FIELD_MAP = [
  { field: "Fondasi", topics: "OS, jaringan, scripting, virtualisasi", lab: "Bangun lab VM", modul: "K1, K5–K7" },
  { field: "Jaringan", topics: "Segmentasi, VLAN, IDS/IPS, VPN, zero trust, Wi-Fi, DDoS", lab: "Rancang jaringan kantor", modul: "K5" },
  { field: "Sistem", topics: "Hardening Linux & Windows, Active Directory, patching, endpoint", lab: "Amankan domain lab", modul: "K6" },
  { field: "Kriptografi", topics: "Hash, simetris, asimetris, PKI, TLS, manajemen kunci, pasca-kuantum", lab: "Buat CA sendiri", modul: "K8" },
  { field: "Identitas", topics: "IAM, MFA, SSO, PAM, passkey", lab: "Rancang SSO", modul: "K9" },
  { field: "Aplikasi", topics: "Web, API, mobile, desktop, secure coding, supply chain", lab: "Tambal app latihan", modul: "K10–K12" },
  { field: "Cloud", topics: "IAM cloud, container, Kubernetes, IaC, CSPM", lab: "Audit konfigurasi", modul: "K13" },
  { field: "SOC", topics: "SIEM, EDR, triase peringatan, threat hunting", lab: "Buat aturan deteksi", modul: "K14" },
  { field: "Forensik & respons", topics: "Disk, memori, jaringan, rantai bukti", lab: "Analisis image latihan", modul: "K14" },
  { field: "Analisis malware", topics: "Statis & dinamis di sandbox, IoC, aturan YARA", lab: "Laporan sampel latihan", modul: "Lanjutan" },
  { field: "Reverse engineering", topics: "Assembly, debugger, format file, celah memori", lab: "Crackme & CTF legal", modul: "Lanjutan" },
  { field: "Threat intelligence", topics: "Sumber terbuka, ATT&CK, profil ancaman", lab: "Laporan ancaman", modul: "Lanjutan" },
  { field: "Pengujian ofensif berizin", topics: "Recon, web, jaringan, AD, pelaporan", lab: "Lab dan CTF", modul: "K16" },
  { field: "IoT & OT", topics: "Firmware, protokol industri, segmentasi", lab: "Audit perangkat milik sendiri", modul: "Lanjutan" },
  { field: "Keamanan AI", topics: "Prompt injection, kebocoran data, izin agen, peracunan data", lab: "Uji chatbot buatan sendiri", modul: "K16" },
  { field: "Tata kelola & privasi", topics: "Risiko, ISO 27001, NIST CSF 2.0, UU PDP, audit, kontinuitas", lab: "Susun kebijakan", modul: "K15" },
  { field: "Keamanan fisik", topics: "Akses ruangan, perangkat hilang, pembuangan data", lab: "Checklist kantor", modul: "K3, K15" },
];

const ROADMAP = [
  { stage: 1, time: "Bulan 1–3", focus: "K1–K5", done: "Bisa menjelaskan jalur sebuah request" },
  { stage: 2, time: "Bulan 4–6", focus: "K6–K9", done: "Server lab aman dan bisa dipulihkan" },
  { stage: 3, time: "Bulan 7–12", focus: "K10–K14", done: "Proyek lanjut selesai" },
  { stage: 4, time: "Tahun kedua", focus: "K15, K16 + satu spesialisasi", done: "Portofolio dan sertifikat" },
];

const SPECIALIZATIONS = [
  { path: "Blue team / SOC", fit: "Investigasi dan pola", cert: "Security+, CySA+" },
  { path: "AppSec / DevSecOps", fit: "Ngoding", cert: "CSSLP" },
  { path: "Cloud security", fit: "Infrastruktur", cert: "Security AWS / Azure" },
  { path: "Penetration testing", fit: "Memecahkan teka-teki", cert: "eJPT, OSCP" },
  { path: "GRC", fit: "Proses dan dokumen", cert: "ISO 27001, CISA" },
];

const LEGAL_SITES = [
  { name: "OverTheWire", url: "https://overthewire.org", use: "Dasar Linux & CTF" },
  { name: "picoCTF", url: "https://picoctf.org", use: "CTF pemula" },
  { name: "TryHackMe", url: "https://tryhackme.com", use: "Lab terpandu" },
  { name: "Hack The Box", url: "https://www.hackthebox.com", use: "Lab menengah-lanjut" },
  { name: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", use: "Keamanan web" },
  { name: "CyberDefenders", url: "https://cyberdefenders.org", use: "Blue team" },
];

/* ------------------------------------------------------------------ */
/* 4. PANEL                                                            */
/* ------------------------------------------------------------------ */

export function CyberExtrasPanel() {
  const [openLab, setOpenLab] = useState<number | null>(1);

  return (
    <div className="space-y-6">
      {/* Rules of engagement */}
      <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-1.5">
        <div className="font-bold text-sm inline-flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-red-600" /> Aturan Main Track K
        </div>
        <ul className="list-disc pl-5 space-y-0.5">
          <li><strong>Prasyarat:</strong> Track 0 (terminal, jaringan) dan dasar Python.</li>
          <li><strong>Lab:</strong> hanya target tiruan yang terisolasi, tanpa akses ke sistem asli.</li>
          <li><strong>Etika:</strong> materi pengujian selalu meminta izin tertulis dan batas cakupan.</li>
          <li><strong>Alur tiap materi:</strong> tebak → coba → lihat akibat → penjelasan → kuis.</li>
        </ul>
      </div>

      {/* Live mini games */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <InboxPhishingLive />
        <PasswordStrengthMeter />
      </div>

      {/* Real-time projects */}
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
        <h3 className="text-sm font-bold text-ink-900 inline-flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-orange-500" /> 15 Proyek Real-Time (semua data simulasi di ArchForge)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-ink-500 border-b border-line">
                <th className="py-2 pr-3">Lv</th>
                <th className="py-2 pr-3">Proyek</th>
                <th className="py-2 pr-3">Yang terjadi secara langsung</th>
                <th className="py-2 pr-3">Dipelajari</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {REALTIME_PROJECTS.map((p) => (
                <tr key={p.name} className="border-b border-line/60">
                  <td className="py-2 pr-3 font-mono">{p.level}</td>
                  <td className="py-2 pr-3 font-semibold text-ink-900">{p.name}</td>
                  <td className="py-2 pr-3 text-ink-600">{p.live}</td>
                  <td className="py-2 pr-3 text-ink-600">{p.learn}</td>
                  <td className="py-2">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap",
                        p.status === "live" && "bg-emerald-100 text-emerald-700",
                        p.status === "lab" && "bg-orange-100 text-orange-700",
                        p.status === "soon" && "bg-surface-200 text-ink-500"
                      )}
                    >
                      {p.status === "live" ? "Main di atas" : p.status === "lab" ? "Lab materi" : "Mode tim (segera)"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-ink-500">
          Unsur seru: timer & bar kesehatan sistem, papan skor per sesi, replay insiden, dan mode tim 2–4 orang (duel/tim memerlukan layanan realtime terpisah).
        </p>
      </div>

      {/* Server hardening labs */}
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
        <h3 className="text-sm font-bold text-ink-900 inline-flex items-center gap-1.5">
          <Server className="w-4 h-4 text-orange-500" /> 11 Proyek Pertahanan Server Nyata (VM lokal / VPS milikmu sendiri)
        </h3>
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Awas terkunci:</strong> sebelum mematikan login password atau menyalakan firewall, pastikan kunci SSH berhasil di sesi kedua dan port SSH diizinkan.
        </div>
        <div className="space-y-2">
          {SERVER_LABS.map((lab) => (
            <div key={lab.no} className="rounded-xl bg-white border border-line overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenLab(openLab === lab.no ? null : lab.no)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-surface-50 transition"
              >
                <span className="text-xs font-semibold text-ink-900">
                  <span className="font-mono text-orange-600 mr-1.5">#{lab.no}</span>
                  {lab.task}
                </span>
                <span className="text-[10px] text-ink-500 whitespace-nowrap">{lab.tool}</span>
              </button>
              {openLab === lab.no && (
                <div className="px-3.5 pb-3 space-y-2 text-xs">
                  <pre className="p-2.5 rounded-lg bg-[#141210] text-emerald-300 font-mono text-[11px] overflow-x-auto whitespace-pre">{lab.cmd}</pre>
                  <div className="p-2 rounded-lg bg-green-50 border border-green-200 text-green-900">
                    <strong>Bukti berhasil:</strong> {lab.proof}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-500">
          Di ArchForge: kerjakan di servermu sendiri, lalu laporkan hasil lulus/gagal. Pemeriksa tidak pernah meminta password atau kunci privat.
        </p>
      </div>

      {/* Assessment */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {[
          { k: "Kuis", when: "Tiap materi", pass: "Benar minimal 80%" },
          { k: "Lab", when: "Tiap modul", pass: "Semua uji otomatis lolos" },
          { k: "Boss Level", when: "Akhir level", pass: "Skenario selesai tanpa kebocoran" },
        ].map((a) => (
          <div key={a.k} className="p-3.5 rounded-xl bg-surface-50 border border-line">
            <div className="font-bold text-ink-900">{a.k}</div>
            <div className="text-ink-500">{a.when}</div>
            <div className="mt-1 text-ink-700">Lulus jika: {a.pass}</div>
          </div>
        ))}
      </div>

      {/* Field map */}
      <details className="p-5 rounded-2xl bg-surface-50 border border-line group" open>
        <summary className="cursor-pointer text-sm font-bold text-ink-900 inline-flex items-center gap-1.5 list-none">
          <Map className="w-4 h-4 text-orange-500" /> Peta Lengkap 17 Bidang Cyber Security
        </summary>
        <p className="text-xs text-ink-500 mt-2">Tidak ada orang yang ahli di semuanya. Targetnya: paham luas semua bidang, lalu dalam di satu atau dua.</p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-ink-500 border-b border-line">
                <th className="py-2 pr-3">Bidang</th>
                <th className="py-2 pr-3">Materi</th>
                <th className="py-2 pr-3">Latihan</th>
                <th className="py-2">Modul</th>
              </tr>
            </thead>
            <tbody>
              {FIELD_MAP.map((f) => (
                <tr key={f.field} className="border-b border-line/60">
                  <td className="py-2 pr-3 font-semibold text-ink-900 whitespace-nowrap">{f.field}</td>
                  <td className="py-2 pr-3 text-ink-600">{f.topics}</td>
                  <td className="py-2 pr-3 text-ink-600">{f.lab}</td>
                  <td className="py-2 font-mono text-orange-700 whitespace-nowrap">{f.modul}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {/* Roadmap + specializations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
          <h3 className="text-sm font-bold text-ink-900 inline-flex items-center gap-1.5">
            <Route className="w-4 h-4 text-orange-500" /> Peta Jalan Belajar (10–15 jam/minggu)
          </h3>
          <ol className="space-y-2">
            {ROADMAP.map((r) => (
              <li key={r.stage} className="p-3 rounded-xl bg-white border border-line text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink-900">Tahap {r.stage} • {r.focus}</span>
                  <span className="text-ink-500">{r.time}</span>
                </div>
                <div className="text-ink-600 mt-0.5">Tanda selesai: {r.done}</div>
              </li>
            ))}
          </ol>
        </div>
        <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
          <h3 className="text-sm font-bold text-ink-900 inline-flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-orange-500" /> Jalur Spesialisasi & Sertifikat
          </h3>
          <div className="space-y-2">
            {SPECIALIZATIONS.map((s) => (
              <div key={s.path} className="p-3 rounded-xl bg-white border border-line text-xs flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-ink-900">{s.path}</div>
                  <div className="text-ink-500">Cocok jika suka: {s.fit}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold whitespace-nowrap">{s.cert}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legal practice */}
      <div className="p-5 rounded-2xl bg-surface-50 border border-line space-y-3">
        <h3 className="text-sm font-bold text-ink-900">Tempat Latihan Legal</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {LEGAL_SITES.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-white border border-line hover:border-orange-400 transition text-xs flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-bold text-ink-900">{s.name}</div>
                <div className="text-ink-500">{s.use}</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-ink-400" />
            </a>
          ))}
        </div>
        <p className="text-[11px] text-ink-500">
          Materi keamanan di Track F (sudut pandang arsitek) tetap ada dan terhubung dengan K10 (Keamanan Web) dan K12 (DevSecOps).
        </p>
      </div>
    </div>
  );
}
