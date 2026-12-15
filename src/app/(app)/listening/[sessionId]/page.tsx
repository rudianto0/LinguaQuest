import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { canAccessLevel, type LevelCode } from "@/lib/level-guard";
import { getListeningSession } from "@/lib/listening";
import { getListeningProgressForSession } from "@/lib/listening/progress";
import { ListeningPlayer } from "@/components/listening/ListeningPlayer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const session = getListeningSession(sessionId);
  return { title: session ? `Listening · ${session.title}` : "Listening" };
}

export default async function ListeningSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = getListeningSession(sessionId);
  if (!session) notFound();

  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  if (!canAccessLevel(session.level, user.maxUnlockedLevel as LevelCode)) {
    redirect("/listening");
  }

  const progress = await getListeningProgressForSession(user.id, session.id);

  return <ListeningPlayer session={session} initialProgress={progress} />;
}
