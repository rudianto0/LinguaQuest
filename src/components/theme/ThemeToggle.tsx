"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";

type ThemeChoice = "light" | "dark";

const STORAGE_KEY = "lq-theme";

function readChoice(): ThemeChoice {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "dark") return "dark";
    return "light";
  } catch {
    return "light";
  }
}

function applyTheme(choice: ThemeChoice) {
  document.documentElement.classList.toggle("dark", choice === "dark");
  document.documentElement.style.colorScheme = choice;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initial = readChoice();
    setTheme(initial);
    applyTheme(initial);
    setReady(true);
  }, []);

  const select = (next: ThemeChoice) => {
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the in-memory theme still applies.
    }
  };

  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-wider text-muted">Tema tampilan</p>
      <div
        className="mt-2 grid grid-cols-2 gap-2"
        role="group"
        aria-label="Pilih tema tampilan"
      >
        <button
          type="button"
          aria-pressed={ready && theme === "light"}
          onClick={() => select("light")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition",
            ready && theme === "light"
              ? "border-brand bg-brand-soft text-brand"
              : "border-border bg-surface text-muted hover:border-brand/40 hover:text-ink",
          )}
        >
          <Sun className="h-4 w-4" /> Terang
        </button>
        <button
          type="button"
          aria-pressed={ready && theme === "dark"}
          onClick={() => select("dark")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition",
            ready && theme === "dark"
              ? "border-brand bg-brand-soft text-brand"
              : "border-border bg-surface text-muted hover:border-brand/40 hover:text-ink",
          )}
        >
          <Moon className="h-4 w-4" /> Gelap
        </button>
      </div>
      <p className="mt-1.5 text-[10px] font-semibold text-muted">
        Tersimpan di perangkat ini. Mode gelap mengurangi kelelahan mata saat belajar malam.
      </p>
    </div>
  );
}
