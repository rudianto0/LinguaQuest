"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import type { PublicPlacementQuestion } from "@/lib/placement";
import { ExerciseRenderer } from "@/components/lesson/ExerciseRenderer";
import { Modal } from "@/components/ui/Modal";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { cn } from "@/lib/cn";
import type { AnswerValue } from "@/lib/grading";

interface PlacementResult {
  score: number;
  total: number;
  percent: number;
  level: string;
  levelTitle: string;
  levelSummary: string;
  breakdown: Array<{ skill: string; correct: number; total: number }>;
}

const SKILL_LABELS: Record<string, string> = {
  vocab: "Vocabulary",
  grammar: "Grammar",
  listening: "Listening",
  reading: "Reading",
};

export function PlacementRunner({
  questions,
  accent,
  sfxEnabled,
}: {
  questions: PublicPlacementQuestion[];
  accent: string;
  sfxEnabled: boolean;
}) {
  const router = useRouter();
  const { playFanfare } = useSoundEffects(sfxEnabled);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlacementResult | null>(null);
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
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/placement/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Failed to submit your placement test.");
        return;
      }
      setResult(data as PlacementResult);
      setConfirmOpen(false);
      playFanfare();
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const attemptNext = () => {
    if (index < total - 1) {
      setIndex((value) => value + 1);
      return;
    }
    if (unanswered > 0 && isAnswered) {
      setConfirmOpen(true);
      return;
    }
    if (unanswered > 0) {
      setConfirmOpen(true);
      return;
    }
    setConfirmOpen(true);
  };

  const progress = Math.round(((index + 1) / total) * 100);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  const strongestSkill = useMemo(() => {
    if (!result) return null;
    return [...result.breakdown].sort(
      (a, b) =>
        b.correct / Math.max(1, b.total) - a.correct / Math.max(1, a.total) || b.correct - a.correct,
    )[0];
  }, [result]);

  if (result) {
    return (
      <main className="relative mx-auto flex min-h-dvh max-w-2xl flex-col justify-center overflow-hidden px-4 py-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-soft via-sky-soft to-transparent" />
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="card relative overflow-hidden p-6 text-center sm:p-8"
        >
          <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-brand text-white shadow-[0_6px_0_#46a302]">
            <span className="text-3xl font-black">{result.level}</span>
          </span>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-muted">
            <Target className="h-3.5 w-3.5" /> Placement Test Result
          </p>
          <h1 className="mt-1 text-3xl font-black">Your starting level: {result.level}</h1>
          <p className="mt-1 text-sm font-bold text-brand-shadow">{result.levelTitle}</p>
          <p className="mx-auto mt-3 max-w-md text-sm font-semibold leading-relaxed text-muted">{result.levelSummary}</p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="text-4xl font-black text-ink">
              {result.score}
              <span className="text-lg text-muted">/{result.total}</span>
            </p>
            <p className="text-[11px] font-black uppercase tracking-wider text-muted">correct answers · {result.percent}%</p>
          </div>

          <div className="mt-4 space-y-2 text-left">
            {result.breakdown.map((row) => {
              const percent = row.total === 0 ? 0 : Math.round((row.correct / row.total) * 100);
              return (
                <div key={row.skill} className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>{SKILL_LABELS[row.skill] ?? row.skill}</span>
                    <span className="text-muted">
                      {row.correct}/{row.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-locked">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        percent >= 70 ? "bg-brand" : percent >= 40 ? "bg-gold" : "bg-coral",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {strongestSkill ? (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-muted">
              <Sparkles className="h-3.5 w-3.5 text-gold-shadow" /> Your strongest skill: {SKILL_LABELS[strongestSkill.skill]}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => {
              router.push("/learn");
              router.refresh();
            }}
            className="btn-3d btn-brand mt-6 w-full"
          >
            Start learning at level {result.level} <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-3 text-[11px] font-semibold leading-relaxed text-muted">
            Levels below {result.level} stay open for review at any time. You can switch levels with the level
            button at the top.
          </p>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-28 pt-4 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-shadow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">Placement Test</p>
            <p className="text-sm font-black">Find your starting level</p>
          </div>
        </div>
        <span className="chip bg-white text-muted ring-1 ring-slate-200">
          <Clock className="h-3.5 w-3.5" />
          {minutes}:{String(seconds).padStart(2, "0")}
        </span>
      </header>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-muted">
          <span>
            Question {index + 1} / {total}
          </span>
          <span>{answeredCount} answered</span>
        </div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-locked">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky to-brand"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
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
            onChange={(next) =>
              setAnswers((previous) => ({ ...previous, [current.id]: next }))
            }
            accent={accent}
            uiLocale="en"
          />
        </motion.section>
      </AnimatePresence>

      {error ? (
        <p className="mt-4 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-bold text-coral-shadow">
          {error}
        </p>
      ) : null}

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            className="btn-3d btn-white !min-h-11 !px-3 !text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <p className="hidden flex-1 text-center text-[10px] font-semibold text-muted sm:block">
            You can change your answers before submitting. There is no strict time limit.
          </p>
          <button
            type="button"
            onClick={attemptNext}
            disabled={!isAnswered || submitting}
            className="btn-3d btn-brand ml-auto !min-h-11 flex-1 !text-xs sm:flex-none sm:!px-6"
          >
            {index === total - 1 ? (
              <>
                See results <Trophy className="h-4 w-4" />
              </>
            ) : (
              <>
                Next question <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Submit your placement answers?">
        <div className="flex items-start gap-3 rounded-xl bg-sky-soft p-3 text-sm font-semibold text-sky-shadow">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            You have answered {answeredCount} of {total} questions.
            {unanswered > 0
              ? ` ${unanswered} questions are still blank and will be marked incorrect.`
              : " All questions are answered."}
          </p>
        </div>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-muted">
          Your placement result will immediately set your starting level. You cannot retake this placement test.
        </p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className="btn-3d btn-white flex-1">
            Review answers
          </button>
          <button type="button" onClick={submit} disabled={submitting} className="btn-3d btn-brand flex-1">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitting ? "Scoring..." : "Submit answers"}
          </button>
        </div>
      </Modal>
    </main>
  );
}
