import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { findExercise } from "@/lib/curriculum";
import { findToeflExercise } from "@/lib/toefl/review";
import { gradeExercises } from "@/lib/grading";
import { recordReviewOutcome, markReviewDay, awardXp, XP_REWARDS } from "@/lib/gamification";

const schema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])).default({}),
});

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
    if (!parsed.success) throw new ApiError("Data review tidak valid.", 422);

    const entries = Object.entries(parsed.data.answers);
    if (entries.length === 0) throw new ApiError("Tidak ada jawaban untuk diperiksa.", 422);
    if (entries.length > 30) throw new ApiError("Maksimal 30 soal per sesi review.", 422);

    const resolved = entries
      .map(([exerciseId, answer]) => {
        const found = findExercise(exerciseId);
        if (found) {
          return { exercise: found.exercise, answer, level: found.level, unitId: found.unit.id };
        }
        const toefl = findToeflExercise(exerciseId);
        if (toefl) {
          return { exercise: toefl.exercise, answer, level: toefl.levelCode, unitId: toefl.unitId };
        }
        return null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (resolved.length === 0) throw new ApiError("Soal review tidak ditemukan.", 404);

    const grade = gradeExercises(
      resolved.map((item) => item.exercise),
      Object.fromEntries(resolved.map((item) => [item.exercise.id, item.answer])),
    );

    const outcomes = grade.items.map((item) => ({ exerciseId: item.exercise.id, correct: item.correct }));
    const srs = await recordReviewOutcome(user.id, outcomes);

    const firstReviewToday = await markReviewDay(user.id);
    const xpEarned = firstReviewToday ? XP_REWARDS.review : 0;
    const award = await awardXp(user.id, { xp: xpEarned, lessons: 0 });

    return NextResponse.json({
      score: grade.score,
      correctAnswers: grade.correctCount,
      totalQuestions: grade.total,
      xpEarned,
      mastered: srs.mastered,
      remaining: srs.remaining,
      totalXp: award.totalXp,
      currentStreak: award.currentStreak,
      goalMet: award.goalMet,
      results: grade.items.map((item) => ({
        exerciseId: item.exercise.id,
        prompt: item.exercise.prompt,
        type: item.exercise.type,
        skillTag: item.exercise.skillTag,
        correct: item.correct,
        correctAnswer: item.correctAnswer,
        explanation: item.explanation,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
