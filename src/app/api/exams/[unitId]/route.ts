import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { unitExamAttempts } from "@/db/schema";
import type { ExerciseItem } from "@/lib/curriculum/types";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { assertUnitAccess } from "@/lib/access";
import { findUnit } from "@/lib/curriculum";
import { gradeExercises } from "@/lib/grading";
import { allLessonsCompleted, getProgressSnapshot, promoteAfterCapstone } from "@/lib/progress";
import { awardC2MasterBadge, awardUnitBadge, awardXp, recordMistakes, XP_REWARDS } from "@/lib/gamification";

const schema = z.object({
  questionIds: z.array(z.string()).min(1),
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])).default({}),
  durationSeconds: z.number().int().min(0).max(24 * 60 * 60).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ unitId: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const { unitId } = await params;
    const location = findUnit(unitId);
    if (!location) throw new ApiError("Unit tidak ditemukan.", 404);
    const unit = await assertUnitAccess(user, unitId);

    const snapshot = await getProgressSnapshot(user.id);
    if (!allLessonsCompleted(snapshot, unit)) {
      throw new ApiError("Selesaikan seluruh lesson pada unit ini sebelum mengikuti ujian.", 403, {
        redirectTo: "/learn",
      });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Data ujian tidak valid.", 422);

    const uniqueIds = Array.from(new Set(parsed.data.questionIds));
    if (uniqueIds.length !== unit.exam.questionsPerAttempt) {
      throw new ApiError(`Ujian harus berisi tepat ${unit.exam.questionsPerAttempt} soal.`, 422);
    }
    const poolMap = new Map(unit.exam.questionPool.map((exercise) => [exercise.id, exercise]));
    const selected = uniqueIds
      .map((id) => poolMap.get(id))
      .filter((exercise): exercise is ExerciseItem => Boolean(exercise));
    if (selected.some((exercise) => !exercise)) {
      throw new ApiError("Terdapat soal yang tidak valid untuk unit ini.", 422);
    }
    if (uniqueIds.length > unit.exam.questionPool.length) {
      throw new ApiError("Jumlah soal melebihi bank soal unit.", 422);
    }

    const grade = gradeExercises(selected, parsed.data.answers);
    const passed = grade.score >= unit.exam.passingScore;

    const previousPasses = await db
      .select({ id: unitExamAttempts.id })
      .from(unitExamAttempts)
      .where(
        and(
          eq(unitExamAttempts.userId, user.id),
          eq(unitExamAttempts.unitId, unit.id),
          eq(unitExamAttempts.passed, true),
        ),
      )
      .limit(1);
    const firstPass = passed && previousPasses.length === 0;

    await db.insert(unitExamAttempts).values({
      userId: user.id,
      levelCode: location.level,
      unitId: unit.id,
      scorePercent: grade.score,
      passed,
      totalQuestions: grade.total,
      correctAnswers: grade.correctCount,
    });

    const wrong = grade.items
      .filter((item) => !item.correct)
      .map((item) => ({ exerciseId: item.exercise.id, levelCode: location.level, unitId: unit.id }));
    await recordMistakes(user.id, wrong);

    const xpEarned = firstPass ? XP_REWARDS.unitExam : 0;
    const award = await awardXp(user.id, { xp: xpEarned, lessons: 0 });

    let promotion: { promoted: boolean; newLevel?: string; completedMastery?: boolean } = { promoted: false };

    if (passed) {
      if (firstPass) {
        await awardUnitBadge(user.id, unit);
      }
      if (unit.isLevelCapstone) {
        promotion = await promoteAfterCapstone(user, location.level);
        if (location.level === "C2") {
          await awardC2MasterBadge(user.id);
        }
      }
    }

    const bestRows = await db
      .select({ best: unitExamAttempts.scorePercent })
      .from(unitExamAttempts)
      .where(and(eq(unitExamAttempts.userId, user.id), eq(unitExamAttempts.unitId, unit.id)));

    return NextResponse.json({
      score: grade.score,
      passed,
      correctAnswers: grade.correctCount,
      totalQuestions: grade.total,
      passingScore: unit.exam.passingScore,
      firstPass,
      xpEarned,
      bestScore: Math.max(...bestRows.map((row) => row.best), grade.score),
      mistakes: wrong.length,
      promoted: promotion.promoted,
      newLevel: promotion.newLevel ?? null,
      completedMastery: promotion.completedMastery ?? false,
      totalXp: award.totalXp,
      currentStreak: award.currentStreak,
      dailyXp: award.dailyXp,
      dailyGoalXp: award.dailyGoalXp,
      goalMet: award.goalMet,
      unitTitle: unit.title,
      level: location.level,
      isCapstone: Boolean(unit.isLevelCapstone),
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
