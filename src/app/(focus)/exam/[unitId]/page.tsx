import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { findUnit, toExamQuestion } from "@/lib/curriculum";
import { LEVEL_RANK } from "@/lib/level-guard";
import { allLessonsCompleted, getProgressSnapshot, isUnitUnlocked } from "@/lib/progress";
import { ExamPlayer } from "@/components/exam/ExamPlayer";

export const metadata: Metadata = { title: "Unit Exam" };

function pickRandom<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export default async function ExamPage({ params }: { params: Promise<{ unitId: string }> }) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);
  const { unitId } = await params;
  const location = findUnit(unitId);
  if (!location) redirect("/learn");
  if (LEVEL_RANK[location.level] > LEVEL_RANK[user.maxUnlockedLevel]) redirect("/learn");

  const snapshot = await getProgressSnapshot(user.id);
  if (!isUnitUnlocked(location.level, location.unit, user.maxUnlockedLevel, snapshot.passedUnitIds)) {
    redirect("/learn");
  }
  if (!allLessonsCompleted(snapshot, location.unit)) redirect("/learn");

  const unit = location.unit;
  const selected = pickRandom(unit.exam.questionPool, unit.exam.questionsPerAttempt).map(toExamQuestion);

  return (
    <ExamPlayer
      unitId={unit.id}
      unitTitle={unit.title}
      level={location.level}
      isCapstone={Boolean(unit.isLevelCapstone)}
      passingScore={unit.exam.passingScore}
      questions={selected}
      accent={user.preferredAccent}
      sfxEnabled={user.sfxEnabled}
    />
  );
}
