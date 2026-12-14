"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { requestLogout } from "@/lib/client-session";

type Variant = "sidebar" | "icon" | "menu";

const STYLES: Record<Variant, string> = {
  sidebar:
    "flex w-full items-center gap-3 rounded-2xl border border-slate-200 px-2.5 py-2.5 text-xs font-black text-muted transition hover:border-coral/40 hover:text-coral-shadow",
  icon: "flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-muted transition hover:bg-coral-soft hover:text-coral-shadow",
  menu: "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black uppercase tracking-wide text-muted transition hover:bg-slate-50 hover:text-ink",
};

export function LogoutButton({
  variant = "sidebar",
  className,
  label = "Keluar",
}: {
  variant?: Variant;
  className?: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await requestLogout();
    } finally {
      // Full navigation clears cached RSC payloads from the authenticated session.
      window.location.href = "/login?reason=logout";
    }
  };

  const icon = loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        aria-label="Keluar dari akun"
        title="Keluar dari akun"
        className={cn(STYLES.icon, className)}
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={cn(STYLES[variant], className)}
      aria-label="Keluar dari akun"
    >
      {icon}
      {label}
    </button>
  );
}
