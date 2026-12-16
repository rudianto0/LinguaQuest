"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  Target,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import type { PublicExercise } from "@/lib/curriculum/types";
import { ExerciseRenderer } from "@/components/lesson/ExerciseRenderer";
import { Modal } from "@/components/ui/Modal";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { cn } from "@/lib/cn";
import type { AnswerValue } from "@/lib/grading";

export interface ReviewItem {
  id: string;
  wrongCount: number;
  consecutiveCorrect: number;
  exercise: PublicExercise;
}

interface ReviewResultItem {
  exerciseId: string;
  prompt: string;
  type: string;
  correct: boolean;
  correctAnswer: string | string[];
  explanation: string;
}

interface ReviewResult {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  xpEarned: number;
  mastered: number;
  remaining: number;
  currentStreak: number;
  goalMet: boolean;
  results: ReviewResultItem[];
}

function formatAnswer(value: string | string[]): string {
  return Array.isArray(value) ? value.join(" ") : value;
}

export function ReviewRunner({
  items,
  accent,
  sfxEnabled,
}: {
  items: ReviewItem[];
  accent: string;
  sfxEnabled: boolean;
}) {
  const { playFanfare, playWrong } = useSoundEffects(sfxEnabled);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);

  const current = items[index];
  const total = items.length;
  const value = answers[current?.exercise.id] ?? (current?.exercise.type === "sentence_builder" ? [] : "");
  const isAnswered = Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
  const answeredCount = items.filter((item) => {
    const answer = answers[item.exercise.id];
    return Array.isArray(answer) ? answer.length > 0 : Boolean(String(answer ?? "").trim());
  }).length;

  useEffect(() => {
    if (!result) return;
    if (result.score >= 60) playFanfare();
  }, [result, playFanfare]);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mengirim sesi review.");
        return;
      }
      setResult(data as ReviewResult);
      setConfirmOpen(false);
      if (data.score < 60) playWrong();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const progress = Math.round(((index + 1) / total) * 100);

  if (!current) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <Trophy className="h-12 w-12 text-brand" />
        <h1 className="text-xl font-black">Tidak ada soal untuk direview.</h1>
        <Link href="/learn" className="btn-3d btn-brand">
          Kembali belajar
        </Link>
      </main>
    );
  }

  if (result) {
    const wrongItems = result.results.filter((item) => !item.correct);
    return (
      <main className="mx-auto min-h-dvh max-w-2xl px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <div className="text-center">
            <span
              className={cn(
                "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl",
                result.score >= 60 ? "bg-brand-soft text-brand-shadow" : "bg-coral-soft text-coral-shadow",
              )}
            >
              {result.score >= 60 ? <CheckCircle2 className="h-8 w-8" /> : <Target className="h-8 w-8" />}
            </span>
            <p className="mt-3 text-[11px] font-black uppercase tracking-[0.16em] text-muted">Sesi review selesai</p>
            <h1 className="mt-1 text-2xl font-black">Skor {result.score}%</h1>
            <p className="text-sm font-semibold text-muted">
              {result.correctAnswers}/{result.totalQuestions} benar · {result.mastered} soal dikuasai
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="chip bg-gold-soft text-gold-shadow">
                <Zap className="h-3.5 w-3.5" /> +{result.xpEarned} XP
              </span>
              <span className="chip bg-sky-soft text-sky-shadow">
                <Flame className="h-3.5 w-3.5" /> {result.currentStreak} hari
              </span>
              <span className="chip bg-slate-100 text-muted">{result.remaining} tersisa</span>
            </div>
            {result.goalMet ? (
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-black text-brand-shadow">
                <Sparkles className="h-3.5 w-3.5" /> Daily goal tercapai
              </p>
            ) : null}
          </div>

          {wrongItems.length > 0 ? (
            <div className="mt-6 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-wider text-muted">Yang perlu diulang</p>
              {wrongItems.map((item) => (
                <div key={item.exerciseId} className="rounded-xl border border-coral/20 bg-coral-soft/60 p-3">
                  <p className="text-xs font-black text-ink">{item.prompt}</p>
                  <p className="mt-1 text-[11px] font-semibold leading-relaxed text-muted">{item.explanation}</p>
                  <p className="mt-1 text-[11px] font-black text-brand-shadow">
                    Jawaban benar: {formatAnswer(item.correctAnswer)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-brand-soft p-3 text-center text-xs font-bold text-brand-shadow">
              Semua jawaban benar. Koleksi mistake bank makin bersih!
            </p>
          )}

          <div className="mt-6 space-y-2">
            <Link href="/learn" className="btn-3d btn-brand w-full">
              Kembali ke peta belajar <ArrowRight className="h-4 w-4" />
            </Link>
            {result.remaining > 0 ? (
              <button type="button" onClick={() => window.location.reload()} className="btn-3d btn-white w-full">
                <RotateCcw className="h-4 w-4" /> Review sesi berikutnya
              </button>
            ) : null}
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-28 pt-4 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/learn"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-muted shadow-sm ring-1 ring-slate-200 hover:text-ink"
            aria-label="Keluar review"
          >
            <X className="h-5 w-5" />
          </Link>
          <div>
            <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-muted">
              <RotateCcw className="h-3 w-3" /> Mistake Bank
            </p>
            <p className="text-sm font-black">Review & spaced repetition</p>
          </div>
        </div>
        <span className="chip bg-coral-soft text-[10px] text-coral-shadow">
          {current.wrongCount}x salah
        </span>
      </header>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-muted">
          <span>
            Soal {index + 1} / {total}
          </span>
          <span>{answeredCount} terjawab</span>
        </div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-locked">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-coral to-gold"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <p className="mt-1.5 text-[10px] font-semibold text-muted">
          Benar 2 kali berturut-turut = soal dianggap dikuasai dan keluar dari daftar aktif.
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={current.exercise.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.16 }}
          className="mt-5 flex-1"
        >
          <ExerciseRenderer
            exercise={current.exercise}
            value={value}
            onChange={(next) => setAnswers((previous) => ({ ...previous, [current.exercise.id]: next }))}
            accent={accent}
          />
        </motion.section>
      </AnimatePresence>

      {error ? (
        <p className="mt-4 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-bold text-coral-shadow">{error}</p>
      ) : null}

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            className="btn-3d btn-white !min-h-11 !px-3 !text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </button>
          <button
            type="button"
            onClick={() => {
              if (index === total - 1) setConfirmOpen(true);
              else setIndex((value) => value + 1);
            }}
            disabled={!isAnswered}
            className="btn-3d btn-brand ml-auto !min-h-11 flex-1 !text-xs sm:flex-none sm:!px-6"
          >
            {index === total - 1 ? (
              <>
                Selesai review <Check className="h-4 w-4" />
              </>
            ) : (
              <>
                Berikutnya <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Selesaikan sesi review?">
        <p className="rounded-xl bg-sky-soft p-3 text-sm font-semibold text-sky-shadow">
          {answeredCount} dari {total} soal terjawab. Soal kosong dihitung salah dan tetap berada di mistake bank.
        </p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className="btn-3d btn-white flex-1">
            Periksa lagi
          </button>
          <button type="button" onClick={submit} disabled={submitting} className="btn-3d btn-brand flex-1">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitting ? "Memeriksa..." : "Kirim jawaban"}
          </button>
        </div>
      </Modal>
    </main>
  );
}
