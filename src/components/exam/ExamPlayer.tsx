"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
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

interface ExamResult {
  score: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  passingScore: number;
  firstPass: boolean;
  xpEarned: number;
  bestScore: number;
  mistakes: number;
  promoted: boolean;
  newLevel: string | null;
  completedMastery: boolean;
  totalXp: number;
  currentStreak: number;
  goalMet: boolean;
  unitTitle: string;
  level: string;
  isCapstone: boolean;
}

export function ExamPlayer({
  unitId,
  unitTitle,
  level,
  isCapstone,
  passingScore,
  questions,
  accent,
  sfxEnabled,
}: {
  unitId: string;
  unitTitle: string;
  level: string;
  isCapstone: boolean;
  passingScore: number;
  questions: PublicExercise[];
  accent: string;
  sfxEnabled: boolean;
}) {
  const router = useRouter();
  const { playFanfare, playWrong } = useSoundEffects(sfxEnabled);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const current = questions[index];
  const total = questions.length;
  const value = answers[current?.id] ?? (current?.type === "sentence_builder" ? [] : "");
  const isAnswered = Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
  const answeredCount = questions.filter((question) => {
    const answer = answers[question.id];
    return Array.isArray(answer) ? answer.length > 0 : Boolean(String(answer ?? "").trim());
  }).length;
  const unanswered = total - answeredCount;

  useEffect(() => {
    if (result) return;
    const timer = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  useEffect(() => {
    if (!result) return;
    router.refresh();
  }, [result, router]);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/exams/${unitId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionIds: questions.map((question) => question.id),
          answers,
          durationSeconds: elapsed,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mengirim ujian.");
        return;
      }
      setResult(data as ExamResult);
      setConfirmOpen(false);
      if (data.passed) playFanfare();
      else playWrong();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const progress = Math.round(((index + 1) / total) * 100);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  const weakestSkills = useMemo(() => result && result.score < 80, [result]);

  if (result) {
    const passed = result.passed;
    return (
      <main className="relative mx-auto flex min-h-dvh max-w-2xl flex-col justify-center overflow-hidden px-4 py-10">
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b",
            passed ? "from-brand-soft to-transparent" : "from-coral-soft to-transparent",
          )}
        />
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="card relative p-6 text-center sm:p-8"
        >
          <span
            className={cn(
              "mx-auto flex h-20 w-20 items-center justify-center rounded-3xl",
              passed ? "bg-brand-soft text-brand-shadow" : "bg-coral-soft text-coral-shadow",
            )}
          >
            {passed ? <Trophy className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
          </span>
          <p className="mt-4 text-[11px] font-black uppercase tracking-[0.16em] text-muted">Unit Mastery Exam</p>
          <h1 className="mt-1 text-2xl font-black">{result.unitTitle}</h1>
          <p className={cn("mt-3 text-6xl font-black", passed ? "text-brand-shadow" : "text-coral-shadow")}>
            {result.score}%
          </p>
          <p className="text-sm font-bold text-muted">
            {result.correctAnswers} dari {result.totalQuestions} benar · passing {result.passingScore}%
          </p>

          <div className="mt-5 rounded-2xl bg-slate-50 p-3">
            <p className={cn("text-sm font-black", passed ? "text-brand-shadow" : "text-coral-shadow")}>
              {passed ? "Unit lulus! Unit berikutnya terbuka." : "Belum lulus. Perbaiki materi lalu coba lagi."}
            </p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
              {passed
                ? isCapstone
                  ? "Kamu menuntaskan unit capstone level ini."
                  : "Lanjutkan ke unit berikutnya di peta belajar."
                : "Soal yang salah sudah masuk Mistake Bank. Latih di tab Review, atau ulangi ujian dengan soal baru."}
            </p>
            {!passed && weakestSkills ? (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-bold text-muted">
                <Lock className="h-3.5 w-3.5" /> Skor terbaikmu: {result.bestScore}%
              </p>
            ) : null}
          </div>

          {result.promoted ? (
            <div className="mt-3 rounded-2xl border border-gold/40 bg-gold-soft p-3">
              <p className="flex items-center justify-center gap-1.5 text-sm font-black text-[#8a6a00]">
                <Sparkles className="h-4 w-4" /> Level {result.newLevel} terbuka!
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#8a6a00]">
                Kamu naik level. Kembali ke peta belajar untuk mulai.
              </p>
            </div>
          ) : null}
          {result.completedMastery ? (
            <div className="mt-3 rounded-2xl border border-gold/40 bg-gold-soft p-3">
              <p className="flex items-center justify-center gap-1.5 text-sm font-black text-[#8a6a00]">
                <Trophy className="h-4 w-4" /> Badge CEFR C2 Master diraih!
              </p>
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-gold-soft p-2.5">
              <p className="text-[9px] font-black uppercase tracking-wide text-[#8a6a00]">XP</p>
              <p className="text-base font-black">+{result.xpEarned}</p>
            </div>
            <div className="rounded-xl bg-sky-soft p-2.5">
              <p className="text-[9px] font-black uppercase tracking-wide text-sky-shadow">Streak</p>
              <p className="flex items-center justify-center gap-1 text-base font-black">
                <Flame className="h-3.5 w-3.5" /> {result.currentStreak}
              </p>
            </div>
            <div className="rounded-xl bg-coral-soft p-2.5">
              <p className="text-[9px] font-black uppercase tracking-wide text-coral-shadow">Mistake</p>
              <p className="text-base font-black">{result.mistakes}</p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <Link href="/learn" className="btn-3d btn-brand w-full">
              Kembali ke peta belajar <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/review" className="btn-3d btn-white w-full">
              <RotateCcw className="h-4 w-4" /> Latih soal yang salah
            </Link>
            {!passed ? (
              <button type="button" onClick={() => window.location.reload()} className="btn-3d btn-white w-full">
                Ulangi ujian dengan soal baru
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
            aria-label="Keluar dari ujian"
          >
            <X className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-muted">
              <ShieldCheck className="h-3 w-3" /> Unit Exam · {level}
            </p>
            <p className="truncate text-sm font-black">{unitTitle}</p>
          </div>
        </div>
        <span className="chip bg-white text-muted ring-1 ring-slate-200">
          {minutes}:{String(seconds).padStart(2, "0")}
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
            className="h-full rounded-full bg-gradient-to-r from-gold to-brand"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-muted">
          <Lock className="h-3 w-3" /> Passing grade {passingScore}%. Jawaban tidak diperiksa sampai ujian dikirim.
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={current.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.16 }}
          className="mt-5 flex-1"
        >
          <ExerciseRenderer
            exercise={current}
            value={value}
            onChange={(next) => setAnswers((previous) => ({ ...previous, [current.id]: next }))}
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
                Kirim ujian <Trophy className="h-4 w-4" />
              </>
            ) : (
              <>
                Berikutnya <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Kirim jawaban Unit Exam?">
        <div className="flex items-start gap-3 rounded-xl bg-sky-soft p-3 text-sm font-semibold text-sky-shadow">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            {answeredCount} dari {total} soal terjawab.
            {unanswered > 0 ? ` ${unanswered} soal kosong dihitung salah.` : " Semua soal sudah terjawab."}
          </p>
        </div>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-muted">
          Nilai minimal {passingScore}% untuk lulus. Jika lulus, unit berikutnya terbuka dan kamu mendapat +50 XP.
        </p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className="btn-3d btn-white flex-1">
            Periksa lagi
          </button>
          <button type="button" onClick={submit} disabled={submitting} className="btn-3d btn-brand flex-1">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitting ? "Menilai..." : "Kirim ujian"}
          </button>
        </div>
      </Modal>
    </main>
  );
}
