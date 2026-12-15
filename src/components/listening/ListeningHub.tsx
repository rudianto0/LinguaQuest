"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  MessageSquare,
  Mic,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { LevelCode } from "@/lib/level-guard";
import { cn } from "@/lib/cn";
import type { ListeningFormat, ListeningSession } from "@/types/listening";

type FilterValue = "all" | ListeningFormat;

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "story", label: "Cerita (Story)" },
  { value: "conversation", label: "Percakapan (Conversation)" },
];

export function ListeningHub({
  level,
  sessions,
  completedSessionIds,
  scores,
}: {
  level: LevelCode;
  sessions: ListeningSession[];
  completedSessionIds: string[];
  scores: Record<string, number>;
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const completedSet = useMemo(() => new Set(completedSessionIds), [completedSessionIds]);

  const visibleSessions = useMemo(
    () => (filter === "all" ? sessions : sessions.filter((session) => session.format === filter)),
    [filter, sessions],
  );

  const completedCount = sessions.filter((session) => completedSet.has(session.id)).length;

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-toefl-soft blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-coral-soft blur-2xl" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-toefl-shadow">
            <Headphones className="h-4 w-4" /> Listening Studio
          </p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            Latih telingamu lewat cerita & percakapan.
          </h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-muted">
            Dengarkan sesi bertahap sesuai level CEFR, mulai dari tempo pelan A1 hingga lintas aksen C2. Tutup
            teks dulu, lalu buka transkrip & terjemahan jika perlu.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="chip bg-white text-toefl-shadow ring-1 ring-toefl/20">
              <BookOpen className="h-3.5 w-3.5" /> {sessions.filter((item) => item.format === "story").length} cerita
            </span>
            <span className="chip bg-white text-coral-shadow ring-1 ring-coral/20">
              <MessageSquare className="h-3.5 w-3.5" />{" "}
              {sessions.filter((item) => item.format === "conversation").length} percakapan
            </span>
            <span className="chip bg-white text-brand-shadow ring-1 ring-brand/20">
              <CheckCircle2 className="h-3.5 w-3.5" /> {completedCount}/{sessions.length} selesai
            </span>
            <span className="chip bg-white text-[#8a6a00] ring-1 ring-gold/30">
              <Sparkles className="h-3.5 w-3.5" /> +15 XP per sesi
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white/80 p-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-toefl-soft text-toefl-shadow">
                <Volume2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-muted">
                  Menampilkan Listening Level
                </p>
                <p className="text-sm font-black">
                  <span className="rounded-md bg-toefl-soft px-1.5 py-0.5 text-toefl-shadow">{level}</span>{" "}
                  {sessions.length} sesi siap didengarkan
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter tipe listening">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={cn(
                "rounded-full border-2 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide transition",
                filter === item.value
                  ? "border-toefl bg-toefl text-white"
                  : "border-slate-200 bg-white text-muted hover:border-toefl/40 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-bold text-muted">
          Menampilkan {visibleSessions.length} dari {sessions.length} sesi
        </span>
      </div>

      {visibleSessions.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-sm font-bold text-muted">Belum ada sesi untuk filter ini.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleSessions.map((session) => {
            const isStory = session.format === "story";
            const completed = completedSet.has(session.id);
            const bestScore = scores[session.id];
            return (
              <Link
                key={session.id}
                href={`/listening/${session.id}`}
                className="card group flex flex-col p-4 transition hover:-translate-y-0.5 hover:border-toefl/40 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "chip text-[10px]",
                        isStory
                          ? "bg-toefl-soft text-toefl-shadow"
                          : "bg-coral-soft text-coral-shadow",
                      )}
                    >
                      {isStory ? (
                        <BookOpen className="h-3 w-3" />
                      ) : (
                        <MessageSquare className="h-3 w-3" />
                      )}
                      {isStory ? "Story" : "Conversation"}
                    </span>
                    <span className="chip bg-slate-100 text-[10px] text-muted">
                      {session.level} · {session.defaultRate.toFixed(2)}x
                    </span>
                    <span className="chip bg-slate-50 text-[10px] text-muted">{session.topicTag}</span>
                  </div>
                  {completed ? (
                    <span className="chip shrink-0 bg-[#ccfbf1] text-[10px] text-[#0f766e]">
                      <CheckCircle2 className="h-3 w-3" /> Selesai
                      {bestScore !== undefined ? ` · ${bestScore}%` : ""}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-3 text-lg font-black leading-snug transition group-hover:text-toefl-shadow">
                  {session.title}
                </h2>
                <p className="mt-1 flex-1 text-xs font-semibold leading-relaxed text-muted">
                  {session.subtitle}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3 text-[10px] font-bold text-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {session.estimatedMinutes} menit
                    </span>
                    <span className="flex items-center gap-1">
                      <Mic className="h-3.5 w-3.5" /> {session.lines.length} baris
                    </span>
                  </div>
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full transition",
                      isStory
                        ? "bg-toefl-soft text-toefl-shadow group-hover:bg-toefl group-hover:text-white"
                        : "bg-coral-soft text-coral-shadow group-hover:bg-coral group-hover:text-white",
                    )}
                    aria-hidden="true"
                  >
                    <Headphones className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <section className="card flex items-start gap-3 border-toefl/20 bg-gradient-to-br from-toefl-soft/70 to-white p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-toefl-shadow ring-1 ring-toefl/20">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-black">Listen First Mode</p>
          <p className="mt-0.5 text-xs font-semibold leading-relaxed text-muted">
            Transkrip disembunyikan saat sesi dimulai. Fokus ke suara dulu, lalu buka teks Inggris dan terjemahan
            Indonesia kapan saja. Setiap sesi ditutup 3 pertanyaan pemahaman.
          </p>
        </div>
      </section>
    </div>
  );
}
