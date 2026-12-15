import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { canAccessLevel } from "@/lib/level-guard";
import { getListeningSession, scoreListeningAnswers } from "@/lib/listening";
import { completeListeningSession } from "@/lib/listening/progress";

const schema = z.object({
  sessionId: z.string().min(1).max(32),
  answers: z.record(z.string(), z.enum(["A", "B", "C", "D"])),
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
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data jawaban listening tidak valid.", 422);
    }

    const session = getListeningSession(parsed.data.sessionId);
    if (!session) throw new ApiError("Sesi listening tidak ditemukan.", 404);

    if (!canAccessLevel(session.level, user.maxUnlockedLevel)) {
      throw new ApiError(
        `Selesaikan dan lulus seluruh ujian di level ${user.maxUnlockedLevel} untuk membuka level ini.`,
        403,
        { maxUnlockedLevel: user.maxUnlockedLevel },
      );
    }

    const grade = scoreListeningAnswers(session, parsed.data.answers);
    const completion = await completeListeningSession(
      user.id,
      session.id,
      session.level,
      grade.scorePercent,
    );

    return NextResponse.json({
      sessionId: session.id,
      level: session.level,
      scorePercent: grade.scorePercent,
      bestScorePercent: completion.bestScorePercent,
      correct: grade.correct,
      total: grade.total,
      completed: true,
      firstCompletion: completion.firstCompletion,
      attempts: completion.attempts,
      xpAwarded: completion.xpAwarded,
      xpEarned: completion.xpAwarded,
      results: grade.results,
      award: completion.award
        ? {
            totalXp: completion.award.totalXp,
            currentStreak: completion.award.currentStreak,
            dailyXp: completion.award.dailyXp,
            dailyGoalXp: completion.award.dailyGoalXp,
            goalMet: completion.award.goalMet,
          }
        : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
