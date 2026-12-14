import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { flattenSection, getToeflPackage } from "@/lib/toefl";
import type { ToeflSectionKey } from "@/lib/toefl/types";
import { ToeflTestRunner, type RunnerSection } from "@/components/toefl/ToeflTestRunner";

export const metadata: Metadata = { title: "TOEFL Test" };

const SECTION_TITLES: Record<ToeflSectionKey, string> = {
  listening: "Listening Comprehension",
  structure: "Structure & Written Expression",
  reading: "Reading Comprehension",
};

const SECTION_KEYS: ToeflSectionKey[] = ["listening", "structure", "reading"];

export default async function ToeflTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ packageId: string }>;
  searchParams: Promise<{ mode?: string; section?: string }>;
}) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const { packageId } = await params;
  const sp = await searchParams;
  const pkg = getToeflPackage(packageId);
  if (!pkg) redirect("/toefl");

  let mode: "mini" | "full" | "practice" = pkg.mode === "mini" ? "mini" : "full";
  if (pkg.mode === "full" && sp.mode === "practice") mode = "practice";

  const requestedSection = SECTION_KEYS.includes(sp.section as ToeflSectionKey)
    ? (sp.section as ToeflSectionKey)
    : "listening";
  const practiceSection = mode === "practice" ? requestedSection : undefined;

  const activeSections: ToeflSectionKey[] = mode === "practice" ? [requestedSection] : SECTION_KEYS;

  const sections: RunnerSection[] = activeSections.map((key) => ({
    key,
    title: SECTION_TITLES[key],
    durationMinutes: pkg.sections[key].durationMinutes,
    questions: flattenSection(pkg, key),
  }));

  return (
    <ToeflTestRunner
      packageId={pkg.packageId}
      packageTitle={pkg.title}
      mode={mode}
      practiceSection={practiceSection}
      sections={sections}
      accent={user.preferredAccent}
    />
  );
}
