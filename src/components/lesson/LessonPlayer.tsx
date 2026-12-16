"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  Loader2,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import type { PublicLesson } from "@/lib/curriculum/types";
import { ExerciseRenderer } from "./ExerciseRenderer";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { cn } from "@/lib/cn";
import type { AnswerValue } from "@/lib/grading";

interface CheckFeedback {
  correct: boolean;
  correctAnswer: string | string[];
  explanation: string;
}

interface CompletionResult {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  perfect: boolean;
  firstCompletion: boolean;
  xpEarned: number;
  mistakes: number;
  totalXp: number;
  currentStreak: number;
  dailyXp: number;
  dailyGoalXp: number;
  goalMet: boolean;
}

function formatAnswer(value: string | string[] | undefined): string {
  if (!value) return "-";
  return Array.isArray(value) ? value.join(" ") : value;
}

export function LessonPlayer({
  lesson,
  accent,
  sfxEnabled,
  nextLessonId,
}: {
  lesson: PublicLesson;
  accent: string;
  sfxEnabled: boolean;
  nextLessonId: string | null;
}) {
  const router = useRouter();
  const { playCorrect, playWrong, playFanfare, playTap } = useSoundEffects(sfxEnabled);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [feedback, setFeedback] = useState<CheckFeedback | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompletionResult | null>(null);
  const startedAt = useRef(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  const current = lesson.exercises[index];
  const total = lesson.exercises.length;
  const isLast = index === total - 1;
  const value = answers[current?.id] ?? (current?.type === "sentence_builder" ? [] : "");
  const answered = Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
  const isVocab = current?.type === "vocab_intro";
  const progress = Math.min(100, Math.round(((index + (feedback || isVocab ? 1 : 0)) / total) * 100));

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [index]);

  useEffect(() => {
    if (!result) return;
    router.refresh();
  }, [result, router]);

  const setAnswer = (next: AnswerValue) => {
    if (!current) return;
    setAnswers((previous) => ({ ...previous, [current.id]: next }));
    setError(null);
  };

  const complete = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/lessons/${lesson.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          durationSeconds: Math.round((Date.now() - startedAt.current) / 1000),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal menyimpan hasil lesson.");
        return;
      }
      setResult(data as CompletionResult);
      if (data.score >= 60) playFanfare();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const advance = () => {
    if (isLast) {
      void complete();
      return;
    }
    setFeedback(null);
    setError(null);
    setIndex((currentIndex) => currentIndex + 1);
  };

  const check = async () => {
    if (!current || checking) return;
    if (isVocab) {
      setAnswers((previous) => ({ ...previous, [current.id]: "acknowledged" }));
      playTap();
      advance();
      return;
    }
    if (!answered) return;
    setChecking(true);
    setError(null);
    try {
      const response = await fetch(`/api/lessons/${lesson.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseId: current.id, answer: value }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal memeriksa jawaban.");
        return;
      }
      setFeedback(data as CheckFeedback);
      if (data.correct) playCorrect();
      else playWrong();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setChecking(false);
    }
  };

  const nextHref = nextLessonId ? `/lesson/${nextLessonId}` : "/learn";

  const scoreColor = useMemo(() => {
    if (!result) return "text-ink";
    if (result.score >= 80) return "text-success";
    if (result.score >= 60) return "text-sky";
    return "text-coral";
  }, [result]);

  if (!current) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center p-6 text-center">
        <p className="text-lg font-black">Lesson ini belum memiliki soal.</p>
        <Link href="/learn" className="btn-3d btn-brand mt-4">
          Kembali ke peta belajar
        </Link>
      </main>
    );
  }

  if (result) {
    return (
      <main className="relative mx-auto flex min-h-dvh max-w-xl flex-col justify-center overflow-hidden px-4 py-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-brand-soft to-transparent" />
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="card relative p-6 text-center sm:p-8"
        >
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-soft text-brand-shadow">
            {result.score >= 80 ? <Trophy className="h-10 w-10" /> : <Star className="h-10 w-10" />}
          </span>
          <p className="mt-4 text-[11px] font-black uppercase tracking-[0.16em] text-muted">Lesson selesai</p>
          <h1 className="mt-1 text-2xl font-black">{lesson.title}</h1>
          <p className={cn("mt-4 text-6xl font-black", scoreColor)}>{result.score}%</p>
          <p className="mt-1 text-sm font-bold text-muted">
            {result.correctAnswers} dari {result.totalQuestions} soal benar
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-gold-soft p-3">
              <p className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gold-shadow">
                <Zap className="h-3.5 w-3.5" /> XP didapat
              </p>
              <p className="mt-0.5 text-xl font-black text-ink">+{result.xpEarned}</p>
            </div>
            <div className="rounded-2xl bg-sky-soft p-3">
              <p className="flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-wide text-sky-shadow">
                <Flame className="h-3.5 w-3.5" /> Streak
              </p>
              <p className="mt-0.5 text-xl font-black text-ink">{result.currentStreak} hari</p>
            </div>
          </div>

          {result.perfect ? (
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-black text-brand-shadow">
              <Sparkles className="h-3.5 w-3.5" /> Perfect lesson +10 XP
            </p>
          ) : null}
          {result.goalMet ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1.5 text-xs font-bold text-gold-shadow">
              <CheckCircle2 className="h-3.5 w-3.5" /> Daily goal tercapai!
            </p>
          ) : null}
          {result.mistakes > 0 ? (
            <p className="mt-3 text-xs font-semibold text-muted">
              {result.mistakes} soal masuk Mistake Bank untuk dilatih lagi di tab Review.
            </p>
          ) : null}

          <div className="mt-7 space-y-2">
            <Link href={nextHref} className="btn-3d btn-brand w-full">
              {nextLessonId ? "Lanjut lesson berikutnya" : "Kembali ke peta belajar"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/learn" className="btn-3d btn-white w-full">
              Lihat learning path
            </Link>
            <button type="button" onClick={() => window.location.reload()} className="btn-3d btn-ghost w-full">
              <RotateCcw className="h-4 w-4" /> Ulangi lesson
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main ref={topRef} className="mx-auto min-h-dvh max-w-2xl px-4 pb-40 pt-3 sm:px-6">
      <header className="sticky top-0 z-30 -mx-4 flex items-center gap-3 bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Link
          href="/learn"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-muted shadow-sm ring-1 ring-slate-200 transition hover:text-ink"
          aria-label="Keluar dari lesson"
        >
          <X className="h-5 w-5" />
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-locked">
          <motion.div
            className="h-full rounded-full bg-brand"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <span className="chip bg-gold-soft font-mono text-[10px] text-gold-shadow">
          <Zap className="h-3 w-3" /> +{lesson.xpReward}
        </span>
      </header>

      <div className="mt-2 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-muted">
        <span className="truncate">{lesson.unitTitle}</span>
        <span>
          Soal {index + 1} / {total}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={current.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.18 }}
          className="mt-4"
        >
          <ExerciseRenderer
            exercise={current}
            value={value}
            onChange={setAnswer}
            disabled={Boolean(feedback) || checking}
            revealed={Boolean(feedback)}
            correctAnswer={feedback?.correctAnswer}
            accent={accent}
          />
        </motion.section>
      </AnimatePresence>

      {error ? (
        <p className="mt-4 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-bold text-coral-shadow">
          {error}
        </p>
      ) : null}

      {!feedback ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
          <p className="text-[11px] font-semibold leading-snug text-muted">
            {isVocab
              ? "Dengarkan pelafalan normal & lambat, lalu lanjut."
              : "Pilih jawabanmu, lalu periksa. Penjelasan muncul setelah menjawab."}
          </p>
          <button
            type="button"
            onClick={check}
            disabled={checking || submitting || (!isVocab && !answered)}
            className="btn-3d btn-brand shrink-0 !min-h-11 !px-4 !text-xs"
          >
            {checking || submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isVocab ? "Lanjut" : isLast ? "Selesai" : "Periksa"}
            {!checking && !submitting ? <ArrowRight className="h-4 w-4" /> : null}
          </button>
        </div>
      ) : null}

      <AnimatePresence>
        {feedback ? (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface shadow-[0_-8px_30px_rgba(15,23,42,0.08)]"
          >
            <div className="mx-auto max-w-2xl px-4 py-4">
              <div
                className={cn(
                  "flex items-start gap-3 border-l-4 pl-3",
                  feedback.correct ? "border-success" : "border-coral",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    feedback.correct ? "bg-success-soft text-success" : "bg-coral-soft text-coral-shadow",
                  )}
                >
                  {feedback.correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm font-bold", feedback.correct ? "text-success" : "text-coral-shadow")}>
                    {feedback.correct ? "Benar! Pertahankan." : "Belum tepat."}
                  </p>
                  <p className="mt-0.5 text-base font-medium leading-[1.6] text-muted">{feedback.explanation}</p>
                  {!feedback.correct ? (
                    <p className="mt-1.5 text-xs font-bold text-ink">
                      Jawaban benar: <span className="text-success">{formatAnswer(feedback.correctAnswer)}</span>
                    </p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={advance}
                disabled={submitting}
                className="btn-3d btn-brand mt-3 w-full"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isLast ? "Selesaikan lesson" : "Lanjut"}
                {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {submitting && !feedback ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/70 backdrop-blur-sm">
          <div className="card flex items-center gap-3 px-5 py-4">
            <Loader2 className="h-5 w-5 animate-spin text-brand" />
            <p className="text-sm font-black">Menyimpan hasil...</p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
