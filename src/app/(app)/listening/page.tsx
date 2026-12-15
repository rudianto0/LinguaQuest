import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import type { LevelCode } from "@/lib/level-guard";
import { getListeningSessionsByLevel } from "@/lib/listening";
import { getListeningProgress } from "@/lib/listening/progress";
import { ListeningHub } from "@/components/listening/ListeningHub";

export const metadata: Metadata = { title: "Listening" };

export default async function ListeningPage() {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const level = user.currentLevel as LevelCode;
  const progress = await getListeningProgress(user.id, level);
  const sessions = getListeningSessionsByLevel(level);
  const completedSessionIds = progress
    .filter((entry) => entry.completed)
    .map((entry) => entry.sessionId);
  const scores = Object.fromEntries(
    progress.map((entry) => [entry.sessionId, entry.scorePercent]),
  );

  return (
    <ListeningHub
      level={level}
      sessions={sessions}
      completedSessionIds={completedSessionIds}
      scores={scores}
    />
  );
}
