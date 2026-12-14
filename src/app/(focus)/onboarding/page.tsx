import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { OnboardingChoice } from "@/components/onboarding/OnboardingChoice";

export const metadata: Metadata = { title: "Mulai belajar" };

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  if (user.placementCompleted) redirect("/learn");
  if (user.onboardingPath === "placement") redirect("/placement");

  return <OnboardingChoice displayName={user.displayName} />;
}
