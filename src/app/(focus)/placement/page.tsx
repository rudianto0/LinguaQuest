import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { PLACEMENT_QUESTIONS, toPublicPlacementQuestion } from "@/lib/placement";
import { PlacementRunner } from "@/components/placement/PlacementRunner";

export const metadata: Metadata = { title: "Placement Test" };

export default async function PlacementPage() {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  if (user.placementCompleted) redirect("/learn");

  const target = onboardingTarget(user);
  if (target && target !== "/placement") redirect(target);

  const questions = PLACEMENT_QUESTIONS.map(toPublicPlacementQuestion);

  return (
    <PlacementRunner
      questions={questions}
      accent={user.preferredAccent}
      sfxEnabled={user.sfxEnabled}
    />
  );
}
