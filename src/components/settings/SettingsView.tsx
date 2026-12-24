"use client";

import React, { useState, useEffect } from "react";
import { User, Palette, Save, Check, Loader2, Sun, Moon, Monitor } from "lucide-react";
import {
  applyAppTheme,
  loadEditorPreferences,
  saveEditorPreferences,
  DEFAULT_PREFS,
  type AppThemeMode,
} from "@/lib/user-preferences";

interface SettingsViewProps {
  user?: {
    name?: string;
    email?: string;
    bio?: string;
    role?: string;
  } | null;
}

export function SettingsView({ user }: SettingsViewProps = {}) {
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [email] = useState(user?.email || "");
  const [appTheme, setAppTheme] = useState<AppThemeMode>(DEFAULT_PREFS.appTheme);
  const [contrastMode, setContrastMode] = useState<"faithful" | "aa">(DEFAULT_PREFS.contrastMode);
  const [editorTheme, setEditorTheme] = useState<"dark" | "light">(DEFAULT_PREFS.editorTheme);
  const [fontSize, setFontSize] = useState(String(DEFAULT_PREFS.editorFontSize));
  const [dailyGoal, setDailyGoal] = useState(String(DEFAULT_PREFS.dailyGoalMinutes));
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const p = loadEditorPreferences();
    setAppTheme(p.appTheme);
    setContrastMode(p.contrastMode);
    setEditorTheme(p.editorTheme);
    setFontSize(String(p.editorFontSize));
    setDailyGoal(String(p.dailyGoalMinutes));
  }, []);

  const handleThemePick = (mode: AppThemeMode) => {
    setAppTheme(mode);
    applyAppTheme(mode);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");

    saveEditorPreferences({
      appTheme,
      editorTheme,
      editorFontSize: Number(fontSize) || 13,
      contrastMode,
      dailyGoalMinutes: Number(dailyGoal) || 45,
    });

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name || "Pelajar", bio }),
      });
      if (res.ok) {
        setStatusMsg("Profil & preferensi editor tersimpan!");
      } else {
        setStatusMsg("Preferensi editor tersimpan di browser.");
      }
    } catch {
      setStatusMsg("Preferensi editor tersimpan di browser.");
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMsg(""), 3000);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-2 border-b border-line">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">
          Pengaturan Aplikasi & Profil
        </h1>
        <p className="text-xs sm:text-sm text-ink-500 mt-1">
          Profil disimpan ke Neon DB; preferensi editor (tema & ukuran font) langsung diterapkan ke seluruh CodePlayground.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-5 rounded-card bg-surface-50 border border-line space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-line">
            <User className="w-4 h-4 text-orange-500" />
            <h2 className="text-sm font-bold text-ink-900">Profil Pengguna</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-700">Nama Tampilan</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-white border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-700">Email Akun</label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full h-9 px-3 rounded-lg bg-surface-100 border border-line text-xs text-ink-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink-700">Bio Singkat (tampil di Portofolio)</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Contoh: Mahasiswa CS yang sedang mendalami Python, Rust, dan System Design."
              className="w-full p-2.5 rounded-lg bg-white border border-line text-xs text-ink-900 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="p-5 rounded-card bg-surface-50 border border-line space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-line">
            <Palette className="w-4 h-4 text-orange-500" />
            <h2 className="text-sm font-bold text-ink-900">Tampilan, Dark Mode & Editor</h2>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-ink-700">Tema Aplikasi</div>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "light", label: "Terang", icon: Sun },
                  { id: "dark", label: "Gelap (Dark)", icon: Moon },
                  { id: "system", label: "Ikuti Sistem", icon: Monitor },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleThemePick(id)}
                  className={`p-3 rounded-xl border text-left transition flex items-center gap-2 ${
                    appTheme === id ? "border-orange-500 bg-orange-50/50" : "border-line bg-white"
                  }`}
                >
                  <Icon className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <span className="text-xs font-bold text-ink-900">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => setContrastMode("faithful")}
              className={`p-3 rounded-xl border cursor-pointer transition ${
                contrastMode === "faithful" ? "border-orange-500 bg-orange-50/50" : "border-line bg-white"
              }`}
            >
              <div className="text-xs font-bold text-ink-900">Faithful</div>
              <div className="text-[11px] text-ink-500 mt-0.5">Aksen oranye standar `#EE833A`.</div>
            </div>
            <div
              onClick={() => setContrastMode("aa")}
              className={`p-3 rounded-xl border cursor-pointer transition ${
                contrastMode === "aa" ? "border-orange-500 bg-orange-50/50" : "border-line bg-white"
              }`}
            >
              <div className="text-xs font-bold text-ink-900">Kontras Tinggi (WCAG AA)</div>
              <div className="text-[11px] text-ink-500 mt-0.5">Kontras lebih kuat untuk teks kecil.</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-700">Tema Editor</label>
              <select
                value={editorTheme}
                onChange={(e) => setEditorTheme(e.target.value as "dark" | "light")}
                className="w-full h-9 px-3 rounded-lg bg-white border border-line text-xs text-ink-900"
              >
                <option value="dark">Dark Slate</option>
                <option value="light">Light White</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-700">Ukuran Font Editor</label>
              <select
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-white border border-line text-xs text-ink-900"
              >
                <option value="12">12px (Kompak)</option>
                <option value="13">13px (Standar)</option>
                <option value="14">14px (Nyaman)</option>
                <option value="16">16px (Besar)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-700">Target Harian (menit)</label>
              <select
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-white border border-line text-xs text-ink-900"
              >
                <option value="20">20 menit / hari</option>
                <option value="45">45 menit / hari</option>
                <option value="90">90 menit / hari</option>
                <option value="120">120 menit / hari</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {statusMsg && (
            <span className="text-xs text-green-700 font-semibold flex items-center gap-1">
              <Check className="w-4 h-4" />
              <span>{statusMsg}</span>
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs shadow-glow transition flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  );
}
