import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { findLesson, toPublicLesson } from "@/lib/curriculum";
import { LEVEL_RANK } from "@/lib/level-guard";
import { getProgressSnapshot, isUnitUnlocked } from "@/lib/progress";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export const metadata: Metadata = { title: "Lesson" };

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);
  const { id } = await params;
  const location = findLesson(id);
  if (!location) redirect("/learn");
  if (LEVEL_RANK[location.level] > LEVEL_RANK[user.maxUnlockedLevel]) redirect("/learn");

  const snapshot = await getProgressSnapshot(user.id);
  if (!isUnitUnlocked(location.level, location.unit, user.maxUnlockedLevel, snapshot.passedUnitIds)) {
    redirect("/learn");
  }

  const nextLesson = location.unit.lessons[location.lessonIndex + 1] ?? null;

  return (
    <LessonPlayer
      lesson={toPublicLesson(location)}
      accent={user.preferredAccent}
      sfxEnabled={user.sfxEnabled}
      nextLessonId={nextLesson?.id ?? null}
    />
  );
}
