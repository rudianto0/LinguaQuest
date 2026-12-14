"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Settings, ShieldCheck, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { cn } from "@/lib/cn";

export function AdminShell({ displayName, children }: { displayName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Manajemen User", icon: UserRound },
    { href: "/learn", label: "Mode Belajar", icon: BookOpen },
    { href: "/toefl", label: "TOEFL", icon: ShieldCheck },
  ];
  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex">
        <Logo />
        <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-lg bg-toefl-soft px-2 py-1 text-[10px] font-black uppercase tracking-wide text-toefl-shadow">
          <Settings className="h-3 w-3" /> Admin Panel
        </span>
        <nav className="mt-6 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black uppercase tracking-wide transition",
                pathname === item.href ? "bg-toefl-soft text-toefl-shadow" : "text-muted hover:bg-slate-50",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="rounded-2xl border border-slate-200 p-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">Masuk sebagai</p>
            <p className="mt-1 truncate text-sm font-black">{displayName}</p>
          </div>
          <LogoutButton variant="sidebar" />
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Logo size="sm" />
        <div className="flex items-center gap-2">
          <span className="chip bg-toefl-soft text-toefl-shadow">Admin</span>
          <LogoutButton variant="icon" />
        </div>
      </header>

      <main className="lg:ml-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
