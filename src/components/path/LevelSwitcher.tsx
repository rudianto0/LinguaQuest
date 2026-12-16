"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Lock, X } from "lucide-react";
import { LEVEL_LABELS, LEVEL_ORDER, LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import { cn } from "@/lib/cn";

export function LevelSwitcher({
  currentLevel,
  maxUnlockedLevel,
  compact = false,
}: {
  currentLevel: LevelCode;
  maxUnlockedLevel: LevelCode;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [switching, setSwitching] = useState<LevelCode | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const switchLevel = (level: LevelCode) => {
    if (LEVEL_RANK[level] > LEVEL_RANK[maxUnlockedLevel]) {
      setOpen(false);
      setMessage(`Selesaikan dan lulus seluruh ujian di level ${maxUnlockedLevel} untuk membuka level ini.`);
      window.setTimeout(() => setMessage(null), 4500);
      return;
    }
    if (level === currentLevel) {
      setOpen(false);
      return;
    }
    setSwitching(level);
    startTransition(async () => {
      try {
        const response = await fetch("/api/progress/level", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ level }),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          setMessage(data.error ?? "Gagal berpindah level.");
          return;
        }
        setOpen(false);
        router.refresh();
      } finally {
        setSwitching(null);
      }
    });
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          setMessage(null);
        }}
        disabled={pending}
        className={cn(
          "flex items-center gap-1.5 rounded-xl border border-border bg-surface font-bold transition hover:border-brand/50",
          compact ? "h-8 px-2 text-xs" : "h-10 px-3 text-sm",
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Pilih level belajar"
      >
        <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-brand-soft px-1 text-[10px] text-brand-shadow">
          {currentLevel}
        </span>
        <span className="hidden sm:inline">{LEVEL_LABELS[currentLevel]}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "absolute top-[calc(100%+8px)] z-50 w-72 rounded-2xl border border-border bg-surface p-2 shadow-xl",
              compact ? "right-0" : "left-0",
            )}
            role="listbox"
          >
            <div className="flex items-center justify-between px-2 py-1.5">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted">Pilih level</p>
              <button type="button" onClick={() => setOpen(false)} className="text-muted hover:text-ink" aria-label="Tutup">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-1">
              {LEVEL_ORDER.map((level) => {
                const locked = LEVEL_RANK[level] > LEVEL_RANK[maxUnlockedLevel];
                const active = level === currentLevel;
                return (
                  <button
                    key={level}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => switchLevel(level)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                      active ? "bg-brand-soft" : "hover:bg-canvas",
                      locked && "opacity-60",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black",
                        active
                          ? "bg-brand text-white dark:text-[#0F141E]"
                          : locked
                            ? "bg-locked text-locked-text"
                            : "bg-canvas text-ink",
                      )}
                    >
                      {locked ? <Lock className="h-3.5 w-3.5" /> : level}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold">{LEVEL_LABELS[level]}</span>
                      <span className="block text-[10px] font-semibold text-muted">
                        {locked
                          ? `Terkunci · lulus ujian ${maxUnlockedLevel}`
                          : active
                            ? "Level aktif"
                            : "Buka untuk review"}
                      </span>
                    </span>
                    {switching === level ? <span className="text-[10px] font-bold text-muted">...</span> : null}
                    {active ? <Check className="h-4 w-4 text-brand" /> : null}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-[10px] font-semibold leading-relaxed text-muted">
              Level di bawah level maksimum selalu terbuka untuk review. Level di atasnya terkunci sampai seluruh ujian
              level saat ini lulus.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {message ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={cn(
              "absolute top-[calc(100%+8px)] z-50 w-72 rounded-xl border border-gold/40 bg-gold-soft p-3 text-xs font-semibold leading-relaxed text-gold-shadow shadow-lg",
              compact ? "right-0" : "left-0",
            )}
          >
            {message}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
