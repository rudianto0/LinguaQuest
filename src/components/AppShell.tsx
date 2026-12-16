"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  FileBadge,
  Flame,
  Headphones,
  Settings,
  ShieldCheck,
  Swords,
  UserRound,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { LevelSwitcher } from "@/components/path/LevelSwitcher";
import type { LevelCode } from "@/lib/level-guard";
import { cn } from "@/lib/cn";

export interface ShellUser {
  displayName: string;
  username: string;
  role: string;
  currentLevel: LevelCode;
  maxUnlockedLevel: LevelCode;
  totalXp: number;
  currentStreak: number;
  dailyGoalXp: number;
  mustChangePassword: boolean;
}

const NAV_ITEMS = [
  { href: "/learn", label: "Belajar", icon: BookOpen },
  { href: "/listening", label: "Listening", icon: Headphones },
  { href: "/games", label: "Arena", icon: Swords },
  { href: "/vocab", label: "Bank Kata", icon: BookMarked },
  { href: "/review", label: "Review", icon: FileBadge },
  { href: "/toefl", label: "TOEFL", icon: ShieldCheck },
  { href: "/profile", label: "Profil", icon: UserRound },
];

export function AppShell({
  user,
  todayXp,
  children,
}: {
  user: ShellUser;
  todayXp: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface px-4 py-5 md:flex">
        <Logo />
        <nav className="mt-8 space-y-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                isActive(item.href)
                  ? "bg-brand-soft text-brand"
                  : "text-muted hover:bg-canvas hover:text-ink",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                isActive("/admin") ? "bg-brand-soft text-brand" : "text-muted hover:bg-canvas hover:text-ink",
              )}
            >
              <Settings className="h-5 w-5" />
              Admin Panel
            </Link>
          ) : null}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-gold/25 bg-gold-soft p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-shadow">
              <Flame className="h-3.5 w-3.5 fill-gold text-gold-shadow" /> Streak
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">{user.currentStreak} hari</p>
            <p className="text-[10px] font-medium text-gold-shadow">Jaga ritme belajarmu tetap hangat.</p>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-xl border border-border p-2.5 transition hover:border-brand/40 hover:bg-brand-soft/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
              {user.displayName.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-ink">{user.displayName}</span>
              <span className="block truncate text-[10px] font-medium text-muted">@{user.username}</span>
            </span>
            <span className="chip bg-canvas text-[10px] text-muted">{user.totalXp} XP</span>
          </Link>
          <LogoutButton variant="sidebar" />
        </div>
      </aside>

      {/* Mobile header — 2 rows */}
      <header className="sticky top-0 z-40 border-b border-border bg-[rgba(244,246,249,0.92)] backdrop-blur-md dark:bg-[rgba(15,20,30,0.92)] md:hidden">
        <div className="flex h-12 items-center justify-between gap-2 px-4">
          <Logo size="sm" />
        </div>
        <div className="flex items-center justify-between gap-1.5 px-4 pb-2">
          <LevelSwitcher currentLevel={user.currentLevel} maxUnlockedLevel={user.maxUnlockedLevel} compact />
          <div className="flex items-center gap-1">
            <span className="flex h-8 items-center gap-1 rounded-lg bg-gold-soft px-2 text-[11px] font-bold text-gold-shadow">
              <Flame className="h-3.5 w-3.5 fill-gold text-gold-shadow" />
              {user.currentStreak}
            </span>
            <span className="flex h-8 items-center gap-1 rounded-lg bg-brand-soft px-2 text-[11px] font-bold text-brand">
              <Zap className="h-3.5 w-3.5" />
              {todayXp}/{user.dailyGoalXp}
            </span>
            <LogoutButton variant="icon" className="h-8 w-8" />
          </div>
        </div>
      </header>

      {/* Desktop top bar */}
      <div className="sticky top-0 z-30 hidden border-b border-border bg-canvas/85 backdrop-blur md:ml-64 md:block">
        <div className="flex h-16 items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Level</span>
            <LevelSwitcher currentLevel={user.currentLevel} maxUnlockedLevel={user.maxUnlockedLevel} />
          </div>
          <div className="flex items-center gap-2">
            <span className="chip bg-gold-soft text-gold-shadow">
              <Flame className="h-3.5 w-3.5 fill-gold text-gold-shadow" /> {user.currentStreak} hari
            </span>
            <span className="chip bg-brand-soft text-brand">
              <Zap className="h-3.5 w-3.5" /> {todayXp} / {user.dailyGoalXp} XP hari ini
            </span>
          </div>
        </div>
      </div>

      <main className="overflow-x-clip pb-28 md:ml-64 md:pb-10">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-5 md:px-6 md:py-7">
          {user.mustChangePassword ? (
            <Link
              href="/profile"
              className="mb-4 flex items-start gap-2 rounded-xl border border-gold/40 bg-gold-soft p-3 text-xs font-semibold text-gold-shadow"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Kamu masih memakai password sementara dari admin. Ketuk di sini untuk menggantinya.
            </Link>
          ) : null}
          {children}
        </div>
      </main>

      {/* Mobile floating bottom bar */}
      <nav
        className="safe-bottom fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-border bg-white/95 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.25)] backdrop-blur-md md:hidden"
        aria-label="Navigasi utama"
      >
        <div className="grid grid-cols-7">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[8px] font-semibold leading-tight transition min-[360px]:text-[9px]",
                isActive(item.href) ? "text-brand" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-10 items-center justify-center rounded-lg transition",
                  isActive(item.href) ? "bg-brand-soft text-brand" : "",
                )}
              >
                <item.icon className="h-4.5 w-4.5" />
              </span>
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
