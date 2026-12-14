import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { toeflAttempts } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { getToeflPackage, gradeSection, sectionTotals } from "@/lib/toefl";
import { computeToeflScore, toeflCefrRecommendation } from "@/lib/toefl/scoring";
import type { ToeflSectionKey } from "@/lib/toefl/types";
import { awardXp, XP_REWARDS } from "@/lib/gamification";

const answerSchema = z.record(z.string(), z.enum(["A", "B", "C", "D"]).nullable());

const schema = z.object({
  packageId: z.string().min(1),
  mode: z.enum(["mini", "full", "practice"]),
  section: z.enum(["listening", "structure", "reading"]).optional(),
  answers: answerSchema.default({}),
  durationSeconds: z.number().int().min(0).max(6 * 60 * 60).optional(),
});

const SECTIONS: ToeflSectionKey[] = ["listening", "structure", "reading"];

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const onboarding = onboardingTarget(user);
    if (onboarding) {
      throw new ApiError("Pilih cara memulai belajarmu terlebih dahulu.", 403, { redirectTo: onboarding });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data simulasi TOEFL tidak valid.", 422);
    }

    const pkg = getToeflPackage(parsed.data.packageId);
    if (!pkg) throw new ApiError("Paket TOEFL tidak ditemukan.", 404);

    if (parsed.data.mode === "practice" && !parsed.data.section) {
      throw new ApiError("Pilih seksi untuk section practice.", 422);
    }
    if (parsed.data.mode === "full" && pkg.mode !== "full") {
      throw new ApiError("Paket ini bukan full simulation.", 422);
    }
    if (parsed.data.mode === "mini" && pkg.mode !== "mini") {
      throw new ApiError("Paket ini bukan mini test.", 422);
    }

    const practiceSection = parsed.data.mode === "practice" ? parsed.data.section : undefined;

    const grades = Object.fromEntries(
      SECTIONS.map((section) => [section, gradeSection(pkg, section, parsed.data.answers)]),
    ) as Record<ToeflSectionKey, ReturnType<typeof gradeSection>>;

    const totals = sectionTotals(pkg);

    let fallback: { s1Scaled?: number; s2Scaled?: number; s3Scaled?: number } | undefined;
    if (parsed.data.mode === "practice") {
      const latest = await db
        .select({ s1Scaled: toeflAttempts.s1Scaled, s2Scaled: toeflAttempts.s2Scaled, s3Scaled: toeflAttempts.s3Scaled })
        .from(toeflAttempts)
        .where(and(eq(toeflAttempts.userId, user.id)))
        .orderBy(desc(toeflAttempts.createdAt))
        .limit(1);
      fallback = latest[0] ?? undefined;
    }

    const inputs = {
      listening: {
        section: "listening" as const,
        raw: grades.listening.raw,
        total: practiceSection && practiceSection !== "listening" ? 0 : grades.listening.total,
      },
      structure: {
        section: "structure" as const,
        raw: grades.structure.raw,
        total: practiceSection && practiceSection !== "structure" ? 0 : grades.structure.total,
      },
      reading: {
        section: "reading" as const,
        raw: grades.reading.raw,
        total: practiceSection && practiceSection !== "reading" ? 0 : grades.reading.total,
      },
    };

    const score = computeToeflScore(inputs, fallback);
    const recommendation = toeflCefrRecommendation(score.totalScore);
    const xp =
      parsed.data.mode === "full"
        ? XP_REWARDS.toeflFull
        : parsed.data.mode === "mini"
          ? XP_REWARDS.toeflMini
          : XP_REWARDS.toeflPractice;

    const [inserted] = await db
      .insert(toeflAttempts)
      .values({
        userId: user.id,
        packageId: pkg.packageId,
        mode: parsed.data.mode,
        section: practiceSection ?? null,
        s1Raw: grades.listening.raw,
        s2Raw: grades.structure.raw,
        s3Raw: grades.reading.raw,
        s1Scaled: score.s1Scaled,
        s2Scaled: score.s2Scaled,
        s3Scaled: score.s3Scaled,
        totalScore: score.totalScore,
        durationSeconds: parsed.data.durationSeconds ?? 0,
        answers: parsed.data.answers,
      })
      .returning({ id: toeflAttempts.id });

    const award = await awardXp(user.id, { xp, lessons: 0 });

    return NextResponse.json({
      attemptId: inserted.id,
      packageId: pkg.packageId,
      mode: parsed.data.mode,
      section: practiceSection ?? null,
      totalScore: score.totalScore,
      s1Scaled: score.s1Scaled,
      s2Scaled: score.s2Scaled,
      s3Scaled: score.s3Scaled,
      s1Raw: grades.listening.raw,
      s2Raw: grades.structure.raw,
      s3Raw: grades.reading.raw,
      totals,
      recommendation,
      xpEarned: xp,
      currentStreak: award.currentStreak,
      goalMet: award.goalMet,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
