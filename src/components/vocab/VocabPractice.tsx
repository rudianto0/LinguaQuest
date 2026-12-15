"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Loader2,
  Pause,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";
import { cn } from "@/lib/cn";
import { buildMeaningOptions, shuffleWithSeed, type VocabQuizOption } from "@/lib/vocab/utils";
import type { VocabCategory, VocabProgressMap, VocabWord } from "@/lib/vocab/types";

type Mode = "flashcard" | "quiz" | "listening";
type Phase = "modes" | "play" | "result";

interface Question {
  word: VocabWord;
  options: VocabQuizOption[];
}

interface PracticeResult {
  mode: Mode;
  score: number;
  total: number;
  percent: number;
  xpAwarded: number;
  wrong: VocabWord[];
}

const GROUP_SIZE = 20;

const MODE_CARDS: Array<{
  mode: Mode;
  title: string;
  description: string;
  icon: typeof Sparkles;
  tone: string;
}> = [
  {
    mode: "flashcard",
    title: "Flashcard 20 kata",
    description: "Lihat kata dan cara bacanya, tebak arti, lalu balik kartu untuk memeriksa.",
    icon: Sparkles,
    tone: "border-brand/40 bg-brand-soft text-brand-shadow",
  },
  {
    mode: "quiz",
    title: "Kuis kata → arti",
    description: "10 soal pilihan ganda. Uji hafalan tanpa melihat arti terlebih dahulu.",
    icon: Target,
    tone: "border-sky/40 bg-sky-soft text-sky-shadow",
  },
  {
    mode: "listening",
    title: "Listening",
    description: "Dengarkan pengucapan kata, lalu pilih arti yang paling tepat.",
    icon: Headphones,
    tone: "border-coral/40 bg-coral-soft text-coral-shadow",
  },
];

export function VocabPractice({
  words,
  categories,
  progress,
  accent,
  sfxEnabled,
  initialMode,
  initialGroup,
  initialWords,
}: {
  words: VocabWord[];
  categories: VocabCategory[];
  progress: VocabProgressMap;
  accent: string;
  sfxEnabled: boolean;
  initialMode: Mode | null;
  initialGroup: number;
  initialWords: VocabWord[] | null;
}) {
  const { speak, speaking, cancel, supported } = useSpeechEngine(accent);
  const { play: playSound } = useSoundEffects(sfxEnabled);

  const [group, setGroup] = useState(initialGroup);
  const [mode, setMode] = useState<Mode | null>(initialMode);
  const [phase, setPhase] = useState<Phase>(initialMode ? "play" : "modes");
  const [seed, setSeed] = useState(1);
  const [customWords, setCustomWords] = useState<VocabWord[] | null>(initialWords);

  const [flashIndex, setFlashIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [flashResults, setFlashResults] = useState<Array<{ wordId: string; known: boolean }>>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Array<{ wordId: string; selectedId: string }>>([]);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const startedAtRef = useRef(Date.now());

  const groupWords = useMemo(() => {
    const start = (group - 1) * GROUP_SIZE;
    return words.slice(start, start + GROUP_SIZE);
  }, [group, words]);

  const activePool = customWords ?? groupWords;

  const sessionWords = useMemo(() => {
    if (!mode) return [];
    if (mode === "flashcard") return activePool;
    const preferred = activePool.filter((word) => (progress[word.id]?.status ?? "new") !== "mastered");
    const mastered = activePool.filter((word) => progress[word.id]?.status === "mastered");
    return [...shuffleWithSeed(preferred, seed), ...shuffleWithSeed(mastered, seed)].slice(
      0,
      Math.min(10, activePool.length),
    );
  }, [activePool, mode, progress, seed]);

  const questions = useMemo<Question[]>(() => {
    return sessionWords.map((word, index) => ({
      word,
      options: buildMeaningOptions(word, words, seed + index),
    }));
  }, [seed, sessionWords, words]);

  const currentFlash = sessionWords[flashIndex] ?? null;
  const currentQuestion = questions[quizIndex] ?? null;

  useEffect(() => {
    if (!speaking) setPlayingId(null);
  }, [speaking]);

  const playWord = useCallback(
    (word: VocabWord, speed: "normal" | "slow" = "normal") => {
      if (!supported) return;
      if (playingId === word.id && speaking) {
        cancel();
        return;
      }
      setPlayingId(word.id);
      speak(word.word, { speed });
    },
    [cancel, playingId, speak, supported, speaking],
  );

  // Listening mode plays the prompt automatically, but the user can always replay.
  useEffect(() => {
    if (mode !== "listening" || phase !== "play" || !currentQuestion || selectedId) return;
    speak(currentQuestion.word.word, { speed: "normal" });
  }, [currentQuestion, mode, phase, selectedId, speak]);

  const resetSession = () => {
    setFlashIndex(0);
    setRevealed(false);
    setFlashResults([]);
    setQuizIndex(0);
    setSelectedId(null);
    setAnswers([]);
    setResult(null);
    setError(null);
    setSubmitting(false);
  };

  const startMode = (nextMode: Mode) => {
    setMode(nextMode);
    setPhase("play");
    setSeed(Date.now());
    setCustomWords(null);
    resetSession();
    startedAtRef.current = Date.now();
  };

  const finishFlash = async (results: Array<{ wordId: string; known: boolean }>) => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/vocab/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results }),
      });
      const data = (await response.json()) as { xpAwarded?: number; error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal menyimpan sesi hafalan.");
        return;
      }
      const correct = results.filter((item) => item.known).length;
      setResult({
        mode: "flashcard",
        score: correct,
        total: results.length,
        percent: Math.round((correct / results.length) * 100),
        xpAwarded: data.xpAwarded ?? 0,
        wrong: sessionWords.filter((word) => !results.find((item) => item.wordId === word.id && item.known)),
      });
      setPhase("result");
      playSound("levelUp");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const gradeFlash = (known: boolean) => {
    if (!currentFlash) return;
    const nextResults = [...flashResults, { wordId: currentFlash.id, known }];
    playSound(known ? "correct" : "wrong");
    setFlashResults(nextResults);
    if (flashIndex + 1 >= sessionWords.length) {
      void finishFlash(nextResults);
      return;
    }
    setFlashIndex((index) => index + 1);
    setRevealed(false);
  };

  const finishQuiz = async (allAnswers: Array<{ wordId: string; selectedId: string }>) => {
    if (!mode || mode === "flashcard") return;
    // The API stores canonical quiz modes; the UI labels the word -> meaning quiz as "quiz".
    const apiMode = mode === "quiz" ? "word-to-meaning" : mode;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/vocab/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: apiMode,
          durationSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
          answers: allAnswers,
        }),
      });
      const data = (await response.json()) as {
        score?: number;
        total?: number;
        percent?: number;
        xpAwarded?: number;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Gagal menyimpan hasil tes.");
        return;
      }
      const wrongWords = questions
        .filter((question) => allAnswers.some((answer) => answer.wordId === question.word.id && answer.selectedId !== question.word.id))
        .map((question) => question.word);
      setResult({
        mode,
        score: data.score ?? 0,
        total: data.total ?? allAnswers.length,
        percent: data.percent ?? 0,
        xpAwarded: data.xpAwarded ?? 0,
        wrong: wrongWords,
      });
      setPhase("result");
      playSound("levelUp");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const chooseOption = (optionId: string) => {
    if (!currentQuestion || selectedId) return;
    setSelectedId(optionId);
    const nextAnswers = [...answers, { wordId: currentQuestion.word.id, selectedId: optionId }];
    setAnswers(nextAnswers);
    playSound(optionId === currentQuestion.word.id ? "correct" : "wrong");
  };

  const nextQuestion = () => {
    if (!currentQuestion) return;
    if (quizIndex + 1 >= questions.length) {
      void finishQuiz(answers);
      return;
    }
    setQuizIndex((index) => index + 1);
    setSelectedId(null);
  };

  const practiceWrong = () => {
    if (!result || result.wrong.length === 0) return;
    const nextMode: Mode = result.mode === "listening" ? "listening" : "flashcard";
    setMode(nextMode);
    setCustomWords(result.wrong);
    setSeed(Date.now());
    resetSession();
    setGroup(1);
    startedAtRef.current = Date.now();
  };

  const backToModes = () => {
    setMode(null);
    setPhase("modes");
    setCustomWords(null);
    resetSession();
  };

  const sessionProgress =
    phase !== "play" || !mode
      ? 0
      : mode === "flashcard"
        ? Math.round((flashIndex / Math.max(1, sessionWords.length)) * 100)
        : Math.round((quizIndex / Math.max(1, questions.length)) * 100);

  return (
    <main className="container-app relative max-w-3xl py-5">
      <header className="flex items-center justify-between gap-2">
        <Link href="/vocab" className="flex items-center gap-1.5 text-xs font-black text-muted">
          <ArrowLeft className="h-4 w-4" /> Bank Kata
        </Link>
        <Logo size="sm" />
        <span className="chip bg-brand-soft text-[10px] text-brand-shadow">Latihan</span>
      </header>

      {phase === "play" && mode ? (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-[11px] font-black text-muted">
            <span>
              {mode === "flashcard"
                ? `Kata ${Math.min(flashIndex + 1, sessionWords.length)} / ${sessionWords.length}`
                : `Soal ${Math.min(quizIndex + 1, questions.length)} / ${questions.length}`}
            </span>
            <span>{customWords ? "Pilihanmu" : `Bagian ${group}`}</span>          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${sessionProgress}%` }} />
          </div>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-semibold text-coral-shadow">
          {error}
        </div>
      ) : null}

      {phase === "modes" ? (
        <section className="mt-5">
          <h1 className="text-2xl font-black tracking-tight">Pilih cara menghafal</h1>
          <p className="mt-2 text-sm font-semibold text-muted">
            Semua sesi memakai 20 kata per bagian. Setiap jawaban benar memperbarui progres dan jadwal ulang.
          </p>

          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3">
            <button
              type="button"
              onClick={() => setGroup((value) => Math.max(1, value - 1))}
              disabled={group <= 1}
              className="btn-3d btn-white !min-h-9 !px-2 !text-xs"
              aria-label="Bagian sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-center">
              <p className="text-sm font-black">Bagian {group} dari 50</p>
              <p className="text-[11px] font-semibold text-muted">
                {groupWords[0]?.word ?? "-"} — {groupWords[groupWords.length - 1]?.word ?? "-"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGroup((value) => Math.min(50, value + 1))}
              disabled={group >= 50}
              className="btn-3d btn-white !min-h-9 !px-2 !text-xs"
              aria-label="Bagian berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {MODE_CARDS.map((card) => {
              const mastered = groupWords.filter((word) => progress[word.id]?.status === "mastered").length;
              return (
                <button
                  key={card.mode}
                  type="button"
                  onClick={() => startMode(card.mode)}
                  className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border", card.tone)}>
                    <card.icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-black">{card.title}</span>
                    <span className="mt-0.5 block text-[11px] font-semibold leading-relaxed text-muted">
                      {card.description}
                    </span>
                    <span className="mt-1 block text-[10px] font-black uppercase tracking-wide text-muted">
                      {mastered}/20 kata hafal di bagian ini
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-[11px] font-semibold text-muted">
            Butuh 3 jawaban benar berturut-turut agar satu kata berstatus hafal.
          </p>
        </section>
      ) : null}

      {phase === "play" && mode === "flashcard" && currentFlash ? (
        <section className="mt-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setRevealed((value) => !value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setRevealed((value) => !value);
              }
            }}
            className={cn(
              "flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 p-6 text-center transition",
              revealed ? "border-brand/40 bg-brand-soft/50" : "border-slate-200 bg-white",
            )}
          >
            <span className={cn("chip", revealed ? "bg-white text-brand-shadow" : "bg-brand-soft text-brand-shadow")}>
              {categories.find((item) => item.slug === currentFlash.category)?.shortTitle ?? currentFlash.category}
            </span>
            <p className="mt-5 text-4xl font-black leading-tight sm:text-5xl">{currentFlash.word}</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
              {currentFlash.syllables.map((syllable, index) => (
                <span key={`${currentFlash.id}-${index}`} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-black text-muted">
                  {syllable}
                </span>
              ))}
            </div>
            <p className="mt-1 text-sm font-bold text-muted">/{currentFlash.phonetic}/</p>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                playWord(currentFlash);
              }}
              className="btn-3d btn-sky mt-4 !min-h-10 !px-3 !text-xs"
            >
              {playingId === currentFlash.id && speaking ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {playingId === currentFlash.id && speaking ? "Berhenti" : "Dengarkan"}
            </button>

            {revealed ? (
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {currentFlash.meanings.map((meaning) => (
                  <span key={meaning} className="rounded-xl border border-brand/30 bg-white px-3 py-1.5 text-sm font-black">
                    {meaning}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-xs font-bold text-muted">Ketuk kartu untuk melihat arti</p>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => gradeFlash(false)}
              disabled={!revealed || submitting}
              className="btn-3d btn-white !text-sm"
            >
              <XCircle className="h-4 w-4 text-coral-shadow" /> Belum hafal
            </button>
            <button
              type="button"
              onClick={() => gradeFlash(true)}
              disabled={!revealed || submitting}
              className="btn-3d btn-brand !text-sm"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Hafal
            </button>
          </div>

          <div className="mt-3 flex justify-center">
            <button type="button" onClick={() => void finishFlash(flashResults)} disabled={submitting || flashResults.length === 0} className="text-xs font-bold text-muted underline">
              Akhiri sesi sekarang
            </button>
          </div>
        </section>
      ) : null}

      {phase === "play" && (mode === "quiz" || mode === "listening") && currentQuestion ? (
        <section className="mt-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 text-center">
            <span
              className={cn(
                "chip",
                mode === "listening" ? "bg-coral-soft text-coral-shadow" : "bg-sky-soft text-sky-shadow",
              )}
            >
              {mode === "listening" ? <Headphones className="h-3.5 w-3.5" /> : <Target className="h-3.5 w-3.5" />}
              {mode === "listening" ? "Listening" : "Kata → Arti"}
            </span>

            {mode === "listening" ? (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => playWord(currentQuestion.word)}
                  className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-coral-soft text-coral-shadow transition hover:scale-105"
                  aria-label="Putar audio soal"
                >
                  {playingId === currentQuestion.word.id && speaking ? (
                    <Pause className="h-10 w-10" />
                  ) : (
                    <Volume2 className="h-10 w-10" />
                  )}
                </button>
                <p className="mt-3 text-xs font-bold text-muted">
                  {speaking ? "Memutar audio..." : "Tekan untuk memutar ulang"}
                </p>
                <div className="mx-auto mt-2 flex h-6 items-end justify-center gap-1">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={cn(
                        "w-1.5 rounded-full bg-coral transition-all",
                        speaking ? "animate-pulse" : "opacity-30",
                      )}
                      style={{ height: `${8 + ((bar * 7) % 18)}px` }}
                    />
                  ))}
                </div>
                {selectedId ? (
                  <p className="mt-3 text-2xl font-black">{currentQuestion.word.word}</p>
                ) : (
                  <p className="mt-3 text-sm font-bold text-muted">Kata apa yang kamu dengar?</p>
                )}
              </div>
            ) : (
              <div className="mt-5">
                <p className="text-4xl font-black leading-tight sm:text-5xl">{currentQuestion.word.word}</p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
                  {currentQuestion.word.syllables.map((syllable, index) => (
                    <span key={`${currentQuestion.word.id}-${index}`} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-black text-muted">
                      {syllable}
                    </span>
                  ))}
                </div>
                <p className="mt-1 text-sm font-bold text-muted">/{currentQuestion.word.phonetic}/</p>
                <button
                  type="button"
                  onClick={() => playWord(currentQuestion.word)}
                  className="btn-3d btn-sky mt-3 !min-h-10 !px-3 !text-xs"
                >
                  {playingId === currentQuestion.word.id && speaking ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  Dengarkan
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 space-y-2">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedId === option.id;
              const isCorrect = option.id === currentQuestion.word.id;
              const showState = Boolean(selectedId);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseOption(option.id)}
                  disabled={Boolean(selectedId)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition",
                    !showState && "border-slate-200 bg-white hover:border-sky/40 hover:bg-sky-soft/40",
                    showState && isCorrect && "border-brand bg-brand-soft text-brand-shadow",
                    showState && isSelected && !isCorrect && "border-coral bg-coral-soft text-coral-shadow",
                    showState && !isSelected && !isCorrect && "border-slate-200 bg-white opacity-60",
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-black">
                    {String.fromCharCode(65 + index)}
                  </span>{" "}
                  <span className="flex-1">{option.label}</span>
                  {showState && isCorrect ? <CheckCircle2 className="h-4 w-4" /> : null}
                  {showState && isSelected && !isCorrect ? <XCircle className="h-4 w-4" /> : null}
                </button>
              );
            })}
          </div>

          {selectedId ? (
            <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-bold text-muted">
                {selectedId === currentQuestion.word.id ? "Benar!" : "Belum tepat."} Arti dari{" "}
                <strong>{currentQuestion.word.word}</strong>:
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {currentQuestion.word.meanings.map((meaning) => (
                  <span key={meaning} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-black">
                    {meaning}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={nextQuestion}
                disabled={submitting}
                className="btn-3d btn-brand mt-3 w-full !text-sm"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {quizIndex + 1 >= questions.length ? "Lihat hasil" : "Soal berikutnya"}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {phase === "result" && result ? (
        <section className="mt-5">
          <div className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand-soft via-white to-gold-soft p-6 text-center">
            <span className="chip bg-white text-brand-shadow">
              <Trophy className="h-3.5 w-3.5" /> Sesi selesai
            </span>
            <p className="mt-4 text-5xl font-black leading-none">{result.percent}%</p>
            <p className="mt-1 text-sm font-bold text-muted">
              {result.score} benar dari {result.total} · {result.mode === "listening" ? "Listening" : result.mode === "quiz" ? "Kuis" : "Flashcard"}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <span className="chip bg-gold-soft text-[#8a6a00]">+{result.xpAwarded} XP</span>
              {result.wrong.length > 0 ? (
                <span className="chip bg-coral-soft text-coral-shadow">{result.wrong.length} perlu diulang</span>
              ) : (
                <span className="chip bg-brand-soft text-brand-shadow">Semua tepat</span>
              )}
            </div>
          </div>

          {result.xpAwarded === 0 ? (
            <p className="mt-2 text-center text-[11px] font-semibold text-muted">
              XP sesi ini tidak bertambah karena batas harian sudah tercapai atau skor di bawah 70%.
            </p>
          ) : null}

          {result.wrong.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-black uppercase tracking-wider text-muted">Kata yang perlu diulang</p>
              <div className="mt-2 space-y-1.5">
                {result.wrong.slice(0, 10).map((word) => (
                  <div key={word.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black">{word.word}</p>
                      <p className="truncate text-[11px] font-semibold text-muted">
                        /{word.phonetic}/ · {word.meaning}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playWord(word)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-muted"
                      aria-label={`Putar audio ${word.word}`}
                    >
                      {playingId === word.id && speaking ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {result.wrong.length > 0 ? (
              <button type="button" onClick={practiceWrong} className="btn-3d btn-brand w-full !text-sm">
                <RotateCcw className="h-4 w-4" /> Latih yang salah
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (result.mode) startMode(result.mode);
                }}
                className="btn-3d btn-brand w-full !text-sm"
              >
                <RotateCcw className="h-4 w-4" /> Ulangi sesi
              </button>
            )}
            <Link href="/vocab" className="btn-3d btn-white w-full !text-sm">
              Kembali ke Bank Kata
            </Link>
          </div>

          <div className="mt-3 text-center">
            <button type="button" onClick={backToModes} className="text-xs font-bold text-muted underline">
              Pilih mode lain
            </button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
