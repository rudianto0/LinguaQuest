import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { toeflAttempts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getToeflPackage, sectionTotals } from "@/lib/toefl";
import { buildReview } from "@/lib/toefl";
import { toeflCefrRecommendation } from "@/lib/toefl/scoring";
import type { ToeflAnswers } from "@/lib/toefl/types";
import { ToeflReviewClient, type ReviewRow } from "@/components/toefl/ToeflReviewClient";

export const metadata: Metadata = { title: "TOEFL Review" };

export default async function ToeflReviewPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const user = await requireUser();
  const { attemptId } = await params;

  const rows = await db
    .select()
    .from(toeflAttempts)
    .where(and(eq(toeflAttempts.id, attemptId), eq(toeflAttempts.userId, user.id)))
    .limit(1);
  const attempt = rows[0];
  if (!attempt) redirect("/toefl");

  const pkg = getToeflPackage(attempt.packageId);
  if (!pkg) redirect("/toefl");

  const answers = (attempt.answers ?? {}) as ToeflAnswers;
  const review = (buildReview(pkg, answers) as ReviewRow[]).filter(
    (row) => !attempt.section || row.section === attempt.section,
  );
  const totals = sectionTotals(pkg);
  const recommendation = toeflCefrRecommendation(attempt.totalScore);

  return (
    <ToeflReviewClient
      attempt={{
        id: attempt.id,
        packageId: attempt.packageId,
        mode: attempt.mode,
        section: attempt.section,
        totalScore: attempt.totalScore,
        s1Raw: attempt.s1Raw,
        s1Scaled: attempt.s1Scaled,
        s2Raw: attempt.s2Raw,
        s2Scaled: attempt.s2Scaled,
        s3Raw: attempt.s3Raw,
        s3Scaled: attempt.s3Scaled,
        durationSeconds: attempt.durationSeconds,
        createdAt: attempt.createdAt.toISOString(),
      }}
      packageTitle={pkg.title}
      rows={review}
      totals={totals}
      recommendation={recommendation}
    />
  );
}
