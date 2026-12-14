import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, RotateCcw, Target } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { findExercise } from "@/lib/curriculum";
import { getMistakeStats, getUnmasteredMistakes } from "@/lib/progress";
import { toPublicExercise } from "@/lib/curriculum";
import { findToeflExercise } from "@/lib/toefl/review";
import { ReviewRunner, type ReviewItem } from "@/components/review/ReviewRunner";

export const metadata: Metadata = { title: "Review" };

export default async function ReviewPage() {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);
  const [mistakes, stats] = await Promise.all([
    getUnmasteredMistakes(user.id, 10),
    getMistakeStats(user.id),
  ]);

  const items: ReviewItem[] = mistakes.flatMap((row) => {
    const found = findExercise(row.exerciseId);
    if (found) {
      return [
        {
          id: row.id,
          wrongCount: row.wrongCount,
          consecutiveCorrect: row.consecutiveCorrect,
          exercise: toPublicExercise(found.exercise),
        },
      ];
    }
    const toefl = findToeflExercise(row.exerciseId);
    if (toefl) {
      return [
        {
          id: row.id,
          wrongCount: row.wrongCount,
          consecutiveCorrect: row.consecutiveCorrect,
          exercise: toPublicExercise(toefl.exercise),
        },
      ];
    }
    return [];
  });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="card p-6 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-shadow">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-black">Mistake Bank bersih</h1>
          <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-relaxed text-muted">
            {stats.total > 0
              ? `Kamu sudah menguasai ${stats.mastered} dari ${stats.total} soal yang pernah salah. Luar biasa!`
              : "Belum ada soal yang salah. Soal yang keliru di lesson atau ujian akan otomatis muncul di sini."}
          </p>
          <p className="mt-3 text-xs font-semibold text-muted">
            Total dikuasai: {stats.mastered} · Aktif: {stats.active}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/learn" className="btn-3d btn-brand">
              Lanjut belajar <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/toefl" className="btn-3d btn-white">
              <Target className="h-4 w-4" /> Coba TOEFL ITP
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mb-2 max-w-2xl px-4 pt-4 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-black">
            <RotateCcw className="h-5 w-5 text-coral-shadow" /> Mistake Bank
          </h1>
          <p className="text-xs font-semibold text-muted">
            {stats.active} soal aktif · {stats.mastered} dikuasai · sesi ini {items.length} soal
          </p>
        </div>
        <span className="chip bg-coral-soft text-[10px] text-coral-shadow">+15 XP sesi pertama hari ini</span>
      </div>
      <ReviewRunner items={items} accent={user.preferredAccent} sfxEnabled={user.sfxEnabled} />
    </div>
  );
}
