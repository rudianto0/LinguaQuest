import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { VOCAB_CATEGORIES, VOCAB_WORDS, getVocabWord } from "@/lib/vocab";
import { getVocabProgressMap } from "@/lib/vocab/progress";
import { VocabPractice } from "@/components/vocab/VocabPractice";

export const metadata: Metadata = { title: "Latihan Bank Kata" };

const MODES = new Set(["flashcard", "quiz", "listening"]);

export default async function VocabPracticePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; group?: string; words?: string }>;
}) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const params = await searchParams;
  const initialMode = params.mode && MODES.has(params.mode) ? (params.mode as "flashcard" | "quiz" | "listening") : null;
  const rawGroup = Number(params.group ?? 1);
  const initialGroup = Number.isFinite(rawGroup) ? Math.min(50, Math.max(1, Math.floor(rawGroup))) : 1;
  const initialWords = (params.words ?? "")
    .split(",")
    .map((id) => getVocabWord(id.trim()))
    .filter((word): word is NonNullable<typeof word> => word !== null)
    .slice(0, 50);

  const progress = await getVocabProgressMap(user.id);

  return (
    <VocabPractice
      words={VOCAB_WORDS}
      categories={VOCAB_CATEGORIES}
      progress={progress}
      accent={user.preferredAccent}
      sfxEnabled={user.sfxEnabled}
      initialMode={initialMode}
      initialGroup={initialGroup}
      initialWords={initialWords.length > 0 ? initialWords : null}
    />
  );
}
