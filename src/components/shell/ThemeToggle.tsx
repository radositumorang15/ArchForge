"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyAppTheme, loadAppTheme, resolveDarkMode, type AppThemeMode } from "@/lib/user-preferences";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => {
      const mode = loadAppTheme();
      setIsDark(resolveDarkMode(mode));
    };
    sync();

    const onThemeChange = () => sync();
    window.addEventListener("archforge:theme-changed", onThemeChange);
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener?.("change", onThemeChange);

    return () => {
      window.removeEventListener("archforge:theme-changed", onThemeChange);
      mq?.removeEventListener?.("change", onThemeChange);
    };
  }, []);

  const toggle = () => {
    const next: AppThemeMode = isDark ? "light" : "dark";
    applyAppTheme(next);
    setIsDark(!isDark);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap (Dark Mode)"}
      className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/15 text-white/75 hover:text-orange-300 transition border border-white/10"
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
