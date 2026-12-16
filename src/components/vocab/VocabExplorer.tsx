"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Headphones,
  Loader2,
  Pause,
  Search,
  Sparkles,
  Target,
  Volume2,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";
import { cn } from "@/lib/cn";
import { VOCAB_CATEGORY_THEME } from "@/lib/vocab/utils";
import type {
  VocabCategory,
  VocabCategorySlug,
  VocabProgressMap,
  VocabStatus,
  VocabSummary,
  VocabWord,
} from "@/lib/vocab/types";

const GROUP_SIZE = 20;

const STATUS_LABEL: Record<VocabStatus, string> = {
  new: "Baru",
  learning: "Belajar",
  mastered: "Hafal",
};

const STATUS_DOT: Record<VocabStatus, string> = {
  new: "bg-slate-300",
  learning: "bg-gold",
  mastered: "bg-brand",
};

function summarize(progress: VocabProgressMap, total: number): VocabSummary {
  const values = Object.values(progress);
  const now = Date.now();
  const mastered = values.filter((entry) => entry.status === "mastered").length;
  const learning = values.filter((entry) => entry.status === "learning").length;
  const due = values.filter(
    (entry) => entry.nextReviewAt !== null && Date.parse(entry.nextReviewAt) <= now,
  ).length;
  return {
    total,
    mastered,
    learning,
    newCount: Math.max(0, total - values.length),
    due,
  };
}

function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--color-brand, #3b5bdb)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - safe / 100)}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-xl font-black leading-none">{safe}%</p>
        <p className="text-[10px] font-black uppercase tracking-wider text-muted">{label}</p>
      </div>
    </div>
  );
}

export function VocabExplorer({
  words,
  categories,
  progress: initialProgress,
  summary: initialSummary,
  accent,
  initialPage = 1,
}: {
  words: VocabWord[];
  categories: VocabCategory[];
  progress: VocabProgressMap;
  summary: VocabSummary;
  accent: string;
  initialPage?: number;
}) {
  const { speak, speaking, cancel, supported } = useSpeechEngine(accent);
  const [progress, setProgress] = useState<VocabProgressMap>(initialProgress);
  const [summary, setSummary] = useState<VocabSummary>(initialSummary);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<VocabCategorySlug | "all">("all");
  const [status, setStatus] = useState<VocabStatus | "all">("all");
  const [page, setPage] = useState(Math.max(1, initialPage));
  const filtersInitialized = useRef(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return words.filter((word) => {
      if (category !== "all" && word.category !== category) return false;
      if (status !== "all" && (progress[word.id]?.status ?? "new") !== status) return false;
      if (!query) return true;
      return `${word.word} ${word.meaning} ${word.phonetic}`.toLowerCase().includes(query);
    });
  }, [words, category, status, search, progress]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / GROUP_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageWords = filtered.slice((currentPage - 1) * GROUP_SIZE, currentPage * GROUP_SIZE);

  useEffect(() => {
    if (!filtersInitialized.current) {
      filtersInitialized.current = true;
      return;
    }
    setPage(1);
  }, [category, status, search]);

  useEffect(() => {
    if (!speaking) setPlayingId(null);
  }, [speaking]);

  const selectedIndex = selectedId ? filtered.findIndex((word) => word.id === selectedId) : -1;
  const selectedWord = selectedIndex >= 0 ? filtered[selectedIndex] : null;

  const play = (word: VocabWord, speed: "normal" | "slow" = "normal") => {
    if (!supported) return;
    if (playingId === word.id && speaking) {
      cancel();
      return;
    }
    setPlayingId(word.id);
    speak(word.word, { speed });
  };

  const markKnown = async (word: VocabWord) => {
    if (marking) return;
    setMarking(true);
    setNotice(null);
    try {
      const response = await fetch("/api/vocab/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results: [{ wordId: word.id, known: true }] }),
      });
      if (!response.ok) {
        setNotice("Gagal menyimpan. Coba lagi.");
        return;
      }
      const data = (await response.json()) as { newlyMastered?: number; totalMastered?: number };
      setProgress((previous) => {
        const current = previous[word.id];
        const streak = (current?.streak ?? 0) + 1;
        const nextStatus: VocabStatus = streak >= 3 ? "mastered" : "learning";
        const next = {
          ...previous,
          [word.id]: {
            wordId: word.id,
            status: nextStatus,
            correctCount: (current?.correctCount ?? 0) + 1,
            wrongCount: current?.wrongCount ?? 0,
            streak,
            lastReviewedAt: new Date().toISOString(),
            nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          },
        };
        setSummary(summarize(next, words.length));
        return next;
      });
      if (data.newlyMastered && data.newlyMastered > 0) {
        setNotice(`Mantap! ${data.newlyMastered} kata baru masuk status hafal.`);
      } else {
        setNotice("Tersimpan. Kata ini akan muncul lagi untuk pengulangan.");
      }
    } catch {
      setNotice("Tidak dapat terhubung ke server.");
    } finally {
      setMarking(false);
    }
  };

  const percent = Math.round((summary.mastered / summary.total) * 100);

  const hasFilters = category !== "all" || status !== "all" || search.trim() !== "";
  const practiceHref = (mode: "flashcard" | "quiz" | "listening") =>
    hasFilters
      ? `/vocab/practice?mode=${mode}&words=${pageWords.map((word) => word.id).join(",")}`
      : `/vocab/practice?mode=${mode}&group=${currentPage}`;

  return (
    <section className="container-app py-5">
      <div className="relative overflow-hidden rounded-2xl border border-brand/20 bg-gradient-to-br from-brand-soft to-sky-soft p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-brand/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="chip bg-white/80 text-brand-shadow">
              <BookMarked className="h-3.5 w-3.5" /> Bank Kata
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              1.000 kosakata, dihafal 20 kata sekali jalan
            </h1>
            <p className="mt-2 max-w-xl text-sm font-semibold leading-relaxed text-muted">
              Setiap kata dilengkapi cara baca, arti, dan audio. Tandai kata yang sudah hafal, lalu uji
              ingatanmu lewat flashcard, kuis, dan latihan listening.
            </p>
          </div>
          <ProgressRing percent={percent} label="Dikuasai" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Sudah hafal", value: summary.mastered, tone: "text-brand-shadow", icon: CheckCircle2 },
          { label: "Sedang belajar", value: summary.learning, tone: "text-gold-shadow", icon: Target },
          { label: "Belum disentuh", value: summary.newCount, tone: "text-muted", icon: Circle },
          { label: "Jatuh tempo", value: summary.due, tone: "text-coral-shadow", icon: Sparkles },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
              <stat.icon className={cn("h-3.5 w-3.5", stat.tone)} /> {stat.label}
            </p>
            <p className="mt-1 text-2xl font-black">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <Link
          href={practiceHref("flashcard")}
          className="btn-3d btn-brand w-full text-sm"
        >
          <Sparkles className="h-4 w-4" /> Mulai hafalan 20 kata
        </Link>
        <Link
          href={practiceHref("quiz")}
          className="btn-3d btn-white w-full text-sm"
        >
          <Target className="h-4 w-4" /> Tes hafalan
        </Link>
        <Link
          href={practiceHref("listening")}
          className="btn-3d btn-sky w-full text-sm"
        >
          <Headphones className="h-4 w-4" /> Latihan listening
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input-field !pl-9"
              placeholder="Cari kata, cara baca, atau arti..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Cari kata"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "rounded-xl px-2.5 py-1.5 text-[11px] font-black transition",
                category === "all" ? "bg-ink text-white" : "bg-slate-100 text-muted hover:bg-slate-200",
              )}
            >
              Semua
            </button>
            {categories.map((item) => {
              const theme = VOCAB_CATEGORY_THEME[item.slug];
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setCategory(item.slug)}
                  className={cn(
                    "rounded-xl px-2.5 py-1.5 text-[11px] font-black transition",
                    category === item.slug ? theme.chip : "bg-slate-100 text-muted hover:bg-slate-200",
                  )}
                >
                  {item.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "new", "learning", "mastered"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-black transition",
                  status === value ? "bg-sky-soft text-sky-shadow" : "text-muted hover:bg-slate-100",
                )}
              >
                {value === "all" ? "Semua status" : STATUS_LABEL[value]}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-bold text-muted">
            {filtered.length} kata · Bagian {currentPage} dari {pageCount}
          </p>
        </div>
      </div>

      {pageWords.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <p className="text-sm font-bold text-muted">Tidak ada kata yang cocok dengan filter ini.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {pageWords.map((word) => {
            const entry = progress[word.id];
            const wordStatus: VocabStatus = entry?.status ?? "new";
            const theme = VOCAB_CATEGORY_THEME[word.category];
            const isPlaying = playingId === word.id && speaking;
            return (
              <div
                key={word.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(word.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedId(word.id);
                  }
                }}
                className={cn(
                  "group flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-3 text-left transition",
                  "hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  entry?.status === "mastered" ? "border-brand/40" : "border-slate-200",
                )}
              >
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-black", theme.chip)}>
                  {word.no}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-black">{word.word}</p>
                    <span
                      className={cn("h-2 w-2 shrink-0 rounded-full", STATUS_DOT[wordStatus])}
                      title={STATUS_LABEL[wordStatus]}
                    />
                  </div>
                  <p className="truncate text-[11px] font-bold text-muted">/{word.phonetic}/</p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-muted">{word.meaning}</p>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    play(word);
                  }}
                  aria-label={`Putar audio ${word.word}`}
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition",
                    isPlaying ? "bg-brand text-white" : "bg-slate-100 text-muted hover:bg-brand-soft hover:text-brand-shadow",
                  )}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPage(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Halaman sebelumnya"
          className="btn-3d btn-white !min-h-10 !px-2.5 !text-[11px] sm:!px-3 sm:!text-xs"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden min-[360px]:inline">Sebelumnya</span>
        </button>
        <p className="shrink-0 text-center text-[11px] font-black text-muted sm:text-xs">
          Bagian {currentPage} / {pageCount}
        </p>
        <button
          type="button"
          onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
          disabled={currentPage >= pageCount}
          aria-label="Halaman berikutnya"
          className="btn-3d btn-white !min-h-10 !px-2.5 !text-[11px] sm:!px-3 sm:!text-xs"
        >
          <span className="hidden min-[360px]:inline">Berikutnya</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <Modal
        open={selectedWord !== null}
        onClose={() => {
          setSelectedId(null);
          setNotice(null);
        }}
        title={selectedWord ? `Kata #${selectedWord.no}` : "Kata"}
      >
        {selectedWord ? (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-3xl font-black leading-tight">{selectedWord.word}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  {selectedWord.syllables.map((syllable, index) => (
                    <span
                      key={`${selectedWord.id}-${index}`}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-black text-muted"
                    >
                      {syllable}
                    </span>
                  ))}
                  <span className="ml-1 font-mono text-xs font-medium text-muted">/{selectedWord.phonetic}/</span>
                </div>
              </div>
              <span className={cn("chip", VOCAB_CATEGORY_THEME[selectedWord.category].chip)}>
                {selectedWord.category}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => play(selectedWord)}
                className="btn-3d btn-brand !min-h-10 !px-3 !text-xs"
              >
                {playingId === selectedWord.id && speaking ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                Dengarkan
              </button>
              <button
                type="button"
                onClick={() => play(selectedWord, "slow")}
                className="btn-3d btn-white !min-h-10 !px-3 !text-xs"
              >
                <Headphones className="h-4 w-4" /> Lambat 0.68×
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedWord.meanings.map((meaning) => (
                <span
                  key={meaning}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold"
                >
                  {meaning}
                </span>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2">
                <p className="text-[10px] font-black uppercase text-muted">Status</p>
                <p className="text-sm font-black">{STATUS_LABEL[progress[selectedWord.id]?.status ?? "new"]}</p>
              </div>
              <div className="rounded-xl bg-brand-soft p-2">
                <p className="text-[10px] font-black uppercase text-brand-shadow">Benar</p>
                <p className="text-sm font-black">{progress[selectedWord.id]?.correctCount ?? 0}</p>
              </div>
              <div className="rounded-xl bg-coral-soft p-2">
                <p className="text-[10px] font-black uppercase text-coral-shadow">Salah</p>
                <p className="text-sm font-black">{progress[selectedWord.id]?.wrongCount ?? 0}</p>
              </div>
            </div>

            {notice ? (
              <p role="status" className="mt-3 rounded-xl bg-sky-soft p-2 text-center text-xs font-bold text-sky-shadow">
                {notice}
              </p>
            ) : null}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => void markKnown(selectedWord)}
                disabled={marking || progress[selectedWord.id]?.status === "mastered"}
                className="btn-3d btn-brand flex-1 !text-sm"
              >
                {marking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Tandai sudah hafal
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = filtered[(selectedIndex + 1) % filtered.length];
                  if (next) {
                    setSelectedId(next.id);
                    setNotice(null);
                  }
                }}
                className="btn-3d btn-white !px-3"
                aria-label="Kata berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] font-semibold text-muted">
              Bagian {selectedWord.group} · {selectedWord.category} · kata ke-{selectedWord.no} dari {words.length}
            </p>
          </div>
        ) : null}
      </Modal>

      <p className="mt-5 flex items-center justify-center gap-1 text-center text-[11px] font-semibold text-muted">
        <ArrowRight className="h-3.5 w-3.5" /> Tips: 20 kata per bagian, ulangi 3× benar agar status berubah menjadi hafal.
      </p>

      {notice && !selectedWord ? (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white shadow-lg">
          {notice}
          <button type="button" onClick={() => setNotice(null)} className="ml-2" aria-label="Tutup notifikasi">
            <X className="inline h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
