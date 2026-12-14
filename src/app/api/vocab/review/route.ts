import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { awardXp } from "@/lib/gamification";
import { XP_REWARDS } from "@/lib/xp";
import { getVocabWord } from "@/lib/vocab";
import { applyVocabResults, countVocabAttemptsToday, recordVocabAttempt } from "@/lib/vocab/progress";

const schema = z.object({
  results: z
    .array(
      z.object({
        wordId: z.string().regex(/^v\d{4}$/),
        known: z.boolean(),
      }),
    )
    .min(1, "Minimal satu kata.")
    .max(50, "Maksimal 50 kata per sesi."),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const target = onboardingTarget(user);
    if (target) {
      throw new ApiError("Selesaikan onboarding terlebih dahulu.", 403, { redirectTo: target });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data hafalan tidak valid.", 422);
    }

    const results = parsed.data.results.filter((result) => getVocabWord(result.wordId));
    if (results.length === 0) throw new ApiError("Kata tidak ditemukan di Bank Kata.", 422);

    const previousAttempts = await countVocabAttemptsToday(user.id, ["flashcard"]);
    const earnedXp =
      results.length >= 20 && previousAttempts < 1
        ? XP_REWARDS.vocabStudy
        : 0;

    const progress = await applyVocabResults(user.id, results);
    await recordVocabAttempt(user.id, {
      mode: results.length >= 20 ? "flashcard" : "flashcard-partial",
      total: results.length,
      correct: results.filter((result) => result.known).length,
      durationSeconds: 0,
    });

    if (earnedXp > 0) await awardXp(user.id, { xp: earnedXp });

    return NextResponse.json({
      ...progress,
      xpAwarded: earnedXp,
      xpLimitReached: results.length >= 20 && earnedXp === 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
