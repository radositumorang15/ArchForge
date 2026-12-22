"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Home,
  BookOpen,
  Code2,
  Cpu,
  Flame,
  Calendar,
  CheckSquare,
  MessageSquare,
  TrendingUp,
  HelpCircle,
  Settings,
  ChevronDown,
  ChevronRight,
  LogOut,
  MoreVertical,
  Layers,
  FolderGit2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user?: {
    name: string;
    role: string;
    email?: string;
    streak?: number;
  } | null;
  collapsed?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ user, collapsed = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(
    ["/projects", "/interview", "/schedule", "/progress", "/portfolio", "/design-system"].some((p) =>
      pathname.startsWith(p)
    )
  );
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [recentLessons, setRecentLessons] = useState<Array<{ id: string; title: string; href: string }>>([]);

  useEffect(() => {
    const read = () => {
      try {
        const raw = window.localStorage.getItem("archforge_recent_lessons_v1");
        if (raw) setRecentLessons(JSON.parse(raw));
      } catch {
        // ignore
      }
    };
    read();
    window.addEventListener("archforge:recent-changed", read);
    return () => window.removeEventListener("archforge:recent-changed", read);
  }, []);

  // 5 calm, obvious primary items for learners
  const primaryItems = [
    { label: "Beranda", href: "/dashboard", icon: Home },
    { label: "Belajar (Materi)", href: "/tracks", icon: BookOpen },
    { label: "Latihan Kode", href: "/practice", icon: Code2 },
    { label: "Simulator Sistem", href: "/system-design", icon: Cpu },
    { label: "Review Harian", href: "/review", icon: Flame },
  ];

  // Advanced / secondary tools neatly grouped & collapsible
  const advancedItems = [
    { label: "Proyek Portofolio", href: "/projects", icon: CheckSquare },
    { label: "Simulasi Interview", href: "/interview", icon: MessageSquare },
    { label: "Jadwal Belajar", href: "/schedule", icon: Calendar },
    { label: "Statistik Progres", href: "/progress", icon: TrendingUp },
    { label: "Portofolio Saya", href: "/portfolio", icon: FolderGit2 },
    { label: "Referensi Desain", href: "/design-system", icon: Layers },
  ];

  const bottomItems = [
    { label: "Bantuan", href: "/help", icon: HelpCircle },
    { label: "Pengaturan", href: "/settings", icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full select-none text-white/90 relative z-20",
        collapsed ? "w-[72px]" : "w-[236px]"
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 gap-3 border-b border-white/[0.08]">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={onCloseMobile}
        >
          <div className="relative w-8 h-8 flex-shrink-0">
            <Image
              src="/assets/3d/logo/logo-mark-3d.webp"
              alt="ArchForge Logo"
              width={32}
              height={32}
              className="object-contain drop-shadow"
            />
          </div>
          {!collapsed && (
            <span className="font-bold text-[17px] tracking-tight text-white">
              ArchForge
            </span>
          )}
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* 1. Primary 5-item Menu */}
        <div>
          {!collapsed && (
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/40 px-3 mb-2">
              Belajar
            </div>
          )}
          <nav className="space-y-1">
            {primaryItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/tracks" && pathname.startsWith("/learn")) ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={cn(
                    "flex items-center gap-3 px-3 h-10 rounded-xl text-[13.5px] font-medium transition-all",
                    isActive
                      ? "bg-orange-500/20 text-white font-semibold border border-orange-500/35 shadow-[0_2px_12px_rgba(238,131,58,0.2)]"
                      : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 flex-shrink-0",
                      isActive ? "text-orange-400" : "text-white/55"
                    )}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* 2. Collapsible Secondary / Career Tools */}
        {!collapsed && (
          <div>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/45 hover:text-white/75 transition"
            >
              <span>Lanjutan & Portofolio</span>
              {moreOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {moreOpen && (
              <nav className="space-y-0.5 mt-1.5">
                {advancedItems.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={cn(
                        "flex items-center gap-3 px-3 h-9 rounded-xl text-[12.5px] font-medium transition",
                        isActive
                          ? "bg-white/10 text-orange-300 font-semibold"
                          : "text-white/60 hover:text-white hover:bg-white/[0.05]"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0 opacity-80" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>
        )}

        {/* 2.5 Recent Lessons ("Terakhir dibuka", DESIGN.md §10.2) */}
        {!collapsed && recentLessons.length > 0 && (
          <div className="pt-2 border-t border-white/[0.08]">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/40 px-3 mb-1.5">
              Terakhir dibuka
            </div>
            <div className="space-y-0.5">
              {recentLessons.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[12px] transition",
                    pathname === item.href
                      ? "bg-white/10 text-orange-300 font-semibold"
                      : "text-white/60 hover:text-white hover:bg-white/[0.05]"
                  )}
                >
                  <BookOpen className="w-3 h-3 flex-shrink-0 text-orange-400/80" />
                  <span className="truncate">{item.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 3. Utility */}
        <nav className="space-y-0.5 pt-3 border-t border-white/[0.08]">
          {bottomItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-3 px-3 h-9 rounded-xl text-[12.5px] font-medium transition",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/55 hover:text-white hover:bg-white/[0.05]"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0 opacity-75" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Card */}
      <div className="p-3 border-t border-white/[0.08] relative">
        <div
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className={cn(
            "flex items-center gap-3 p-2 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] transition cursor-pointer border border-white/[0.08]",
            collapsed && "justify-center p-1.5"
          )}
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-500 to-orange-400 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
            {user?.name ? user.name[0].toUpperCase() : "T"}
          </div>

          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-white truncate">
                  {user?.name || "Mode Tamu"}
                </div>
                <div className="text-[11px] text-white/55 truncate">
                  {user ? `${user.streak ?? 0} hari streak` : "Masuk untuk simpan progres"}
                </div>
              </div>
              <MoreVertical className="w-4 h-4 text-white/45" />
            </>
          )}
        </div>

        {userMenuOpen && (
          <div className="absolute bottom-16 left-3 right-3 bg-[#1A1815] border border-white/15 rounded-xl shadow-2xl p-1.5 z-50 text-[12px] space-y-1">
            {user ? (
              <>
                <Link
                  href="/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Pengaturan Profil</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-orange-300 hover:bg-white/10 font-semibold"
              >
                <span>Masuk / Daftar</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
