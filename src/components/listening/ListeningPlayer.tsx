"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Languages,
  Loader2,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { useListeningPlayer } from "@/hooks/useListeningPlayer";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";
import { cn } from "@/lib/cn";
import type {
  ListeningCompleteResult,
  ListeningOptionKey,
  ListeningProgressEntry,
  ListeningSession,
} from "@/types/listening";

const OPTION_KEYS: ListeningOptionKey[] = ["A", "B", "C", "D"];

const SPEED_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: "0.65x", value: 0.65 },
  { label: "0.85x", value: 0.85 },
  { label: "Default", value: null },
  { label: "1.0x", value: 1.0 },
  { label: "1.15x", value: 1.15 },
];

export function ListeningPlayer({
  session,
  initialProgress,
}: {
  session: ListeningSession;
  initialProgress: ListeningProgressEntry | null;
}) {
  const router = useRouter();
  const player = useListeningPlayer({
    lines: session.lines,
    level: session.level,
    format: session.format,
    defaultRate: session.defaultRate,
    audioUrl: session.audioUrl ?? null,
  });
  const vocabSpeech = useSpeechEngine();

  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [playingVocab, setPlayingVocab] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, ListeningOptionKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ListeningCompleteResult | null>(null);
  const lineRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resultRef = useRef<HTMLElement | null>(null);

  const isStory = session.format === "story";
  const activeIndex = player.activeIndex;
  const lineNumber = activeIndex !== null ? activeIndex + 1 : 0;
  const progressPercent = session.lines.length
    ? Math.round((lineNumber / session.lines.length) * 100)
    : 0;
  const allAnswered = useMemo(
    () => session.questions.every((question) => Boolean(answers[question.id])),
    [answers, session.questions],
  );

  useEffect(() => {
    if (!showTranscript || activeIndex === null) return;
    lineRefs.current[activeIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activeIndex, showTranscript]);

  useEffect(() => {
    if (!vocabSpeech.speaking) setPlayingVocab(null);
  }, [vocabSpeech.speaking]);

  const playVocab = (word: string) => {
    if (!vocabSpeech.supported) return;
    if (playingVocab === word && vocabSpeech.speaking) {
      vocabSpeech.cancel();
      setPlayingVocab(null);
      return;
    }
    player.stop();
    setPlayingVocab(word);
    vocabSpeech.speak(word, { role: "narrator" });
  };

  const chooseAnswer = (questionId: string, option: ListeningOptionKey) => {
    if (result) return;
    setAnswers((previous) => {
      if (previous[questionId]) return previous;
      return { ...previous, [questionId]: option };
    });
  };

  const submitQuiz = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/listening/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id, answers }),
      });
      const data = (await response.json().catch(() => ({}))) as Partial<ListeningCompleteResult> & {
        error?: string;
        redirectTo?: string;
      };
      if (!response.ok) {
        if (data.redirectTo) {
          router.push(data.redirectTo);
          return;
        }
        setError(data.error ?? "Gagal menyimpan hasil listening. Coba lagi.");
        return;
      }
      setResult(data as ListeningCompleteResult);
      router.refresh();
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setResult(null);
    setError(null);
  };

  const scrollToQuiz = () => {
    document.getElementById("comprehension")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/listening"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted transition hover:text-toefl-shadow"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Listening
        </Link>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "chip text-[10px]",
              isStory ? "bg-toefl-soft text-toefl-shadow" : "bg-coral-soft text-coral-shadow",
            )}
          >
            {isStory ? <BookOpen className="h-3 w-3" /> : <MessageSquare className="h-3 w-3" />}
            {isStory ? "Story" : "Conversation"}
          </span>
          <span className="chip bg-slate-100 text-[10px] text-muted">
            {session.level} · {session.defaultRate.toFixed(2)}x
          </span>
          <span className="chip bg-slate-50 text-[10px] text-muted">{session.topicTag}</span>
        </div>
      </div>

      <header>
        <h1 className="text-2xl font-black leading-tight sm:text-3xl">{session.title}</h1>
        <p className="mt-1 max-w-2xl text-sm font-semibold leading-relaxed text-muted">
          {session.subtitle}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] font-bold text-muted">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {session.estimatedMinutes} menit
          </span>
          <span className="flex items-center gap-1">
            <Headphones className="h-3.5 w-3.5" /> {session.lines.length} baris
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" /> +15 XP saat pertama kali selesai
          </span>
        </div>
      </header>

      {initialProgress ? (
        <div className="flex items-center gap-2 rounded-2xl border border-brand/30 bg-brand-soft px-3 py-2.5 text-xs font-bold text-brand-shadow">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Sesi ini sudah selesai · skor terbaik {initialProgress.scorePercent}% · {initialProgress.attempts}x
          percobaan. Kamu tetap bisa mendengarkan ulang dan mengulang kuis.
        </div>
      ) : null}

      <section className="card relative overflow-hidden border-toefl/20 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-toefl-soft blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-sky-soft blur-2xl" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-toefl-shadow">
                Audio Studio · Listen First Mode
              </p>
              <p className="mt-1 font-display text-lg font-bold leading-snug text-ink sm:text-xl">{session.title}</p>
              <p className="mt-1 text-xs font-medium text-muted">
                {isStory ? "Narator tunggal" : "Multi-suara percakapan"} · kecepatan{" "}
                <span className="font-mono">{player.rate.toFixed(2)}x</span>
              </p>
            </div>
            <div className="flex items-end gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <span
                  key={bar}
                  className={cn(
                    "w-2 origin-bottom rounded-full bg-toefl",
                    player.isPlaying
                      ? "animate-eq h-14"
                      : player.isPaused
                        ? "h-6 opacity-70"
                        : "h-3 opacity-45",
                  )}
                  style={player.isPlaying ? { animationDelay: `${bar * 0.11}s` } : undefined}
                />
              ))}
            </div>
          </div>

          {!player.supported ? (
            <p className="mt-4 rounded-xl border border-gold/30 bg-gold-soft px-3 py-2.5 text-xs font-semibold text-gold-shadow">
              Browser ini tidak mendukung Web Speech API. Kamu tetap bisa membaca transkrip dan mengerjakan kuis
              pemahaman di bawah.
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
            <button
              type="button"
              onClick={player.restart}
              disabled={!player.supported}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-toefl/40 hover:bg-toefl-soft hover:text-toefl-shadow disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Putar ulang dari awal"
              title="Restart"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={player.toggle}
              disabled={!player.supported}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-toefl text-white shadow-sm transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#0F141E]"
              aria-label={player.isPlaying ? "Jeda" : "Putar"}
              title={player.isPlaying ? "Pause" : "Play"}
            >
              {player.isPlaying ? (
                <Pause className="h-7 w-7 fill-current" />
              ) : (
                <Play className="ml-1 h-7 w-7 fill-current" />
              )}
            </button>
            <div className="min-w-[120px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {player.isPlaying ? "Sedang memutar..." : player.isPaused ? "Dijeda" : "Siap diputar"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-ink">
                Kalimat <span className="font-mono">{lineNumber}/{session.lines.length}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-toefl-soft">
            <div
              className="h-full rounded-full bg-toefl transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Kecepatan</span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Kecepatan audio">
              {SPEED_OPTIONS.map((option) => {
                const active = player.speedOverride === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => player.setSpeedOverride(option.value)}
                    aria-pressed={active}
                    title={
                      option.value === null
                        ? `Default level ${session.level} (${session.defaultRate.toFixed(2)}x)`
                        : undefined
                    }
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide transition",
                      active
                        ? "bg-toefl text-white dark:text-[#0F141E]"
                        : "bg-canvas text-muted hover:bg-toefl-soft hover:text-toefl-shadow",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowTranscript((value) => !value)}
          aria-pressed={showTranscript}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide transition",
            showTranscript
              ? "border-toefl bg-toefl-soft text-toefl-shadow"
              : "border-slate-200 bg-white text-muted hover:border-toefl/40 hover:text-ink",
          )}
        >
          {showTranscript ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          Tampilkan Teks Inggris
        </button>
        <button
          type="button"
          onClick={() => setShowTranslation((value) => !value)}
          disabled={!showTranscript}
          aria-pressed={showTranslation}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide transition disabled:cursor-not-allowed disabled:opacity-45",
            showTranslation
              ? "border-coral bg-coral-soft text-coral-shadow"
              : "border-slate-200 bg-white text-muted hover:border-coral/40 hover:text-ink",
          )}
        >
          <Languages className="h-4 w-4" />
          Tampilkan Terjemahan Indo
        </button>
        <button
          type="button"
          onClick={scrollToQuiz}
          className="sm:ml-auto inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-gold/50 bg-gold-soft px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide text-gold-shadow transition hover:border-gold"
        >
          Lanjut ke Kuis Pemahaman <ArrowDown className="h-4 w-4" />
        </button>
      </div>

      {!showTranscript ? (
        <section className="card p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-toefl-soft text-toefl-shadow">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-black">Teks masih disembunyikan</p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
                Fokus mendengarkan dulu. Saat transkrip dibuka, kamu bisa mengklik kalimat mana saja untuk
                mengulang baris tersebut dan menyalakan terjemahan bahasa Indonesia.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="card p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">
              Transkrip · klik kalimat untuk memutar ulang
            </p>
            <span className="text-[10px] font-bold text-muted">{session.lines.length} baris</span>
          </div>
          <div className="space-y-1.5">
            {session.lines.map((line, index) => {
              const isActive = activeIndex === index;
              return (
                <button
                  key={line.id}
                  ref={(node) => {
                    lineRefs.current[index] = node;
                  }}
                  type="button"
                  onClick={() => player.playLine(index)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition",
                    isActive
                      ? "border-toefl/30 bg-[#EEF2FF]"
                      : "border-transparent hover:bg-slate-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-black uppercase",
                      line.genderHint === "female"
                        ? "bg-coral-soft text-coral-shadow"
                        : "bg-sky-soft text-sky-shadow",
                    )}
                  >
                    {line.speaker.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-muted">
                        {line.speaker}
                        {line.accentHint ? ` · ${line.accentHint}` : ""}
                      </span>
                      {isActive && player.isPlaying ? (
                        <span className="chip bg-toefl text-[9px] text-white">Memutar</span>
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 shrink-0 text-locked-text" />
                      )}
                    </span>
                    <span className="mt-1 block text-sm font-bold leading-relaxed text-ink">
                      {line.text}
                    </span>
                    {showTranslation ? (
                      <span className="mt-1.5 block border-t border-dashed border-slate-200 pt-1.5 text-xs font-semibold italic leading-relaxed text-muted">
                        {line.translationId}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted">
            <Sparkles className="h-4 w-4 text-toefl-shadow" /> Kosakata Kunci
          </h2>
          <span className="text-[10px] font-bold text-muted">{session.keyVocab.length} kata</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
          {session.keyVocab.map((vocab) => (
            <div key={vocab.word} className="card min-w-[220px] flex-1 p-3.5 sm:min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-black text-ink">{vocab.word}</p>
                <button
                  type="button"
                  onClick={() => playVocab(vocab.word)}
                  disabled={!vocabSpeech.supported}
                  aria-label={`Putar ${vocab.word}`}
                  title={`Putar ${vocab.word}`}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-toefl-shadow transition hover:border-toefl/40 disabled:cursor-not-allowed disabled:opacity-40",
                    playingVocab === vocab.word && vocabSpeech.speaking && "animate-pulse",
                  )}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 font-mono text-[11px] font-medium text-toefl-shadow">{vocab.ipa}</p>
              <p className="text-[11px] font-semibold text-muted">Cara baca: {vocab.indoGuide}</p>
              <p className="mt-2 text-xs font-bold text-ink">{vocab.meaningId}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="comprehension" ref={resultRef} className="card scroll-mt-24 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-toefl-shadow">
              <Trophy className="h-3.5 w-3.5" /> Comprehension Check
            </p>
            <h2 className="mt-0.5 text-lg font-black">3 Pertanyaan Pemahaman</h2>
          </div>
          <span className="chip bg-toefl-soft text-[10px] text-toefl-shadow">
            {Object.keys(answers).length}/{session.questions.length} terjawab
          </span>
        </div>

        {result ? (
          <div className="animate-pop mt-4 rounded-2xl border border-brand/30 bg-brand-soft p-5 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand text-white shadow-lg">
              <Trophy className="h-8 w-8" />
            </span>
            <h3 className="mt-3 text-2xl font-black">
              {result.scorePercent >= 67 ? "Sesi Selesai! Mantap!" : "Sesi Selesai!"}
            </h3>
            <p className="mt-1 text-sm font-semibold text-muted">
              Kamu menjawab benar {result.correct} dari {result.total} pertanyaan.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="chip bg-white text-sm text-toefl-shadow ring-1 ring-toefl/20">
                Skor {result.scorePercent}%
              </span>
              <span className="chip bg-gold text-sm text-[#0F141E]">
                <Sparkles className="h-4 w-4" /> +{result.xpAwarded} XP
              </span>
              {result.award ? (
                <span className="chip bg-white text-xs text-brand-shadow ring-1 ring-brand/20">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Streak {result.award.currentStreak} hari
                </span>
              ) : null}
            </div>
            {result.xpAwarded === 0 ? (
              <p className="mt-2 text-[11px] font-semibold text-muted">
                XP +15 hanya diberikan saat sesi pertama kali diselesaikan. Skor terbaru tetap tersimpan.
              </p>
            ) : (
              <p className="mt-2 text-[11px] font-semibold text-brand-shadow">
                +15 XP sudah ditambahkan ke total XP, daily activity, dan streak harianmu.
              </p>
            )}

            <div className="mt-4 grid gap-2 text-left">
              {result.results.map((item, index) => {
                const question = session.questions.find((candidate) => candidate.id === item.questionId);
                return (
                  <div
                    key={item.questionId}
                    className={cn(
                      "rounded-2xl border px-3 py-2.5 text-xs",
                      item.correct
                        ? "border-brand/30 bg-white text-brand-shadow"
                        : "border-coral/30 bg-coral-soft/60 text-coral-shadow",
                    )}
                  >
                    <p className="flex items-start gap-2 font-black">
                      {item.correct ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      )}
                      <span>
                        {index + 1}. {question?.prompt}
                      </span>
                    </p>
                    <p className="mt-1 pl-6 font-semibold">
                      Jawabanmu: {item.selectedOption ?? "-"} · Jawaban benar: {item.correctOption}
                    </p>
                    <p className="mt-0.5 pl-6 font-semibold opacity-85">{item.explanation}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link href="/listening" className="btn-3d btn-brand !min-h-11 !text-xs">
                <ArrowLeft className="h-4 w-4" /> Kembali ke Listening
              </Link>
              <button
                type="button"
                onClick={resetQuiz}
                className="btn-3d btn-white !min-h-11 !text-xs"
              >
                <RotateCcw className="h-4 w-4" /> Ulangi Kuis
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 space-y-4">
              {session.questions.map((question, questionIndex) => {
                const selected = answers[question.id];
                const answered = Boolean(selected);
                return (
                  <div key={question.id} className="rounded-2xl border-2 border-slate-200 p-4">
                    <p className="text-sm font-black leading-relaxed">
                      <span className="text-toefl-shadow">{questionIndex + 1}.</span> {question.prompt}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {OPTION_KEYS.map((optionKey) => {
                        const isSelected = selected === optionKey;
                        const isCorrect = question.correctOption === optionKey;
                        return (
                          <button
                            key={optionKey}
                            type="button"
                            disabled={answered}
                            onClick={() => chooseAnswer(question.id, optionKey)}
                            className={cn(
                              "flex min-h-11 items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition",
                              !answered
                                ? "border-slate-200 bg-white hover:border-toefl/50 hover:bg-toefl-soft/40"
                                : isCorrect
                                  ? "border-brand bg-brand-soft text-brand-shadow"
                                  : isSelected
                                    ? "border-coral bg-coral-soft text-coral-shadow"
                                    : "border-slate-200 bg-slate-50 text-locked-text opacity-70",
                            )}
                          >
                            <span
                              className={cn(
                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black",
                                isSelected || (answered && isCorrect)
                                  ? "bg-white"
                                  : "bg-slate-100 text-muted",
                              )}
                            >
                              {optionKey}
                            </span>
                            <span className="flex-1">{question.options[optionKey]}</span>
                            {answered && isCorrect ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            ) : answered && isSelected ? (
                              <XCircle className="h-4 w-4 shrink-0" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    {selected ? (
                      <p
                        className={cn(
                          "mt-3 rounded-xl px-3 py-2 text-xs font-semibold leading-relaxed",
                          selected === question.correctOption
                            ? "bg-brand-soft text-brand-shadow"
                            : "bg-coral-soft text-coral-shadow",
                        )}
                      >
                        {selected === question.correctOption
                          ? "Benar! "
                          : `Belum tepat. Jawaban benar ${question.correctOption}. `}
                        {question.explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {error ? (
              <p className="mt-3 rounded-xl border border-coral/30 bg-coral-soft p-3 text-xs font-bold text-coral-shadow">
                {error}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-muted">
                {allAnswered
                  ? "Semua pertanyaan sudah dijawab. Kirim untuk menyimpan skor dan klaim XP."
                  : "Jawab ketiga pertanyaan di atas untuk menyelesaikan sesi."}
              </p>
              <button
                type="button"
                onClick={submitQuiz}
                disabled={!allAnswered || submitting}
                className="btn-3d btn-brand !min-h-11 !text-xs"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {initialProgress ? "Kirim Ulang Jawaban" : "Selesaikan Sesi · +15 XP"}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
