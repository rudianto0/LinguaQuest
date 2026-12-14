import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { VOCAB_CATEGORIES, VOCAB_WORDS } from "@/lib/vocab";
import { getVocabProgressMap, getVocabSummary } from "@/lib/vocab/progress";
import { VocabExplorer } from "@/components/vocab/VocabExplorer";

export const metadata: Metadata = { title: "Bank Kata" };

export default async function VocabPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const params = await searchParams;
  const rawPage = Number(params.page ?? 1);
  const initialPage = Number.isFinite(rawPage) ? Math.min(50, Math.max(1, Math.floor(rawPage))) : 1;

  const [progress, summary] = await Promise.all([
    getVocabProgressMap(user.id),
    getVocabSummary(user.id),
  ]);

  return (
    <VocabExplorer
      words={VOCAB_WORDS}
      categories={VOCAB_CATEGORIES}
      progress={progress}
      summary={summary}
      accent={user.preferredAccent}
      initialPage={initialPage}
    />
  );
}
