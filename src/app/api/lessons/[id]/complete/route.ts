import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { assertUnitAccess } from "@/lib/access";
import { findLesson } from "@/lib/curriculum";
import { gradeExercises } from "@/lib/grading";
import { awardXp, recordMistakes, XP_REWARDS } from "@/lib/gamification";

const schema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])).default({}),
  durationSeconds: z.number().int().min(0).max(24 * 60 * 60).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const { id } = await params;
    const location = findLesson(id);
    if (!location) throw new ApiError("Lesson tidak ditemukan.", 404);
    await assertUnitAccess(user, location.unit.id);

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Data hasil lesson tidak valid.", 422);

    const grade = gradeExercises(location.lesson.exercises, parsed.data.answers);

    const existing = await db
      .select({ id: lessonProgress.id, bestScore: lessonProgress.bestScore })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, id)))
      .limit(1);

    const firstCompletion = existing.length === 0;
    const bestScore = Math.max(existing[0]?.bestScore ?? 0, grade.score);

    await db
      .insert(lessonProgress)
      .values({
        userId: user.id,
        levelCode: location.level,
        unitId: location.unit.id,
        lessonId: id,
        status: "completed",
        bestScore: grade.score,
        attempts: 1,
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          bestScore: sql`greatest(${lessonProgress.bestScore}, ${grade.score})`,
          attempts: sql`${lessonProgress.attempts} + 1`,
          completedAt: new Date(),
        },
      });

    const wrong = grade.items.filter((item) => !item.correct).map((item) => ({
      exerciseId: item.exercise.id,
      levelCode: location.level,
      unitId: location.unit.id,
    }));
    await recordMistakes(user.id, wrong);

    const xpEarned = firstCompletion
      ? XP_REWARDS.lesson + (grade.perfect ? XP_REWARDS.perfectLesson : 0)
      : 0;
    const award = await awardXp(user.id, { xp: xpEarned, lessons: firstCompletion ? 1 : 0 });

    return NextResponse.json({
      score: grade.score,
      correctAnswers: grade.correctCount,
      totalQuestions: grade.total,
      perfect: grade.perfect,
      firstCompletion,
      bestScore,
      xpEarned,
      mistakes: wrong.length,
      totalXp: award.totalXp,
      currentStreak: award.currentStreak,
      dailyXp: award.dailyXp,
      dailyGoalXp: award.dailyGoalXp,
      goalMet: award.goalMet,
      level: location.level,
      unitId: location.unit.id,
      review: grade.items.map((item) => ({
        exerciseId: item.exercise.id,
        correct: item.correct,
        correctAnswer: item.correctAnswer,
        explanation: item.explanation,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
