import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { gradeExercises } from "@/lib/grading";
import { levelFromPlacementScore, LEVEL_LABELS, LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import { PLACEMENT_QUESTIONS, placementLevelSummary } from "@/lib/placement";

const schema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])).default({}),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    if (user.role === "admin") throw new ApiError("Admin accounts do not take the placement test.", 403);
    if (user.placementCompleted) throw new ApiError("You have already completed the Placement Test.", 409);
    if (!user.onboardingPath) {
      throw new ApiError("Choose how you want to start learning first.", 403, {
        redirectTo: "/onboarding",
      });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Invalid answer data.", 422);

    const grade = gradeExercises(PLACEMENT_QUESTIONS, parsed.data.answers);
    const level = levelFromPlacementScore(grade.correctCount) as LevelCode;

    await db
      .update(users)
      .set({
        placementCompleted: true,
        onboardingPath: "placement",
        placedLevel: level,
        maxUnlockedLevel: level,
        currentLevel: level,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    const bySkill = (["vocab", "grammar", "listening", "reading"] as const).map((skill) => {
      const items = grade.items.filter((item) => item.skillTag === skill);
      return {
        skill,
        correct: items.filter((item) => item.correct).length,
        total: items.length,
      };
    });

    return NextResponse.json({
      score: grade.correctCount,
      total: grade.total,
      percent: grade.score,
      level,
      levelTitle: LEVEL_LABELS[level],
      levelSummary: placementLevelSummary(level).description,
      rank: LEVEL_RANK[level],
      breakdown: bySkill,
      correctAnswers: grade.items.map((item) => ({
        exerciseId: item.exercise.id,
        correct: item.correct,
        skillTag: item.skillTag,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
