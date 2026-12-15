import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { awardXp } from "@/lib/gamification";
import { XP_REWARDS } from "@/lib/xp";
import { getVocabWord } from "@/lib/vocab";
import { applyVocabResults, countVocabAttemptsToday, recordVocabAttempt } from "@/lib/vocab/progress";

const schema = z.object({
  mode: z.enum(["word-to-meaning", "listening"], { error: "Mode tes tidak valid." }),
  durationSeconds: z.number().int().min(0).max(3600).default(0),
  answers: z
    .array(
      z.object({
        wordId: z.string().regex(/^v\d{4}$/, "ID kata tidak valid."),
        selectedId: z.string().regex(/^v\d{4}$/, "ID kata tidak valid."),
      }),
    )
    .min(1, "Minimal satu jawaban.")
    .max(20, "Maksimal 20 soal per sesi."),
});

const QUIZ_MODES = ["word-to-meaning", "listening"];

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
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data tes tidak valid.", 422);
    }

    const answers = parsed.data.answers.filter((answer) => {
      return getVocabWord(answer.wordId) !== null && getVocabWord(answer.selectedId) !== null;
    });
    if (answers.length === 0) throw new ApiError("Kata tidak ditemukan di Bank Kata.", 422);

    const graded = answers.map((answer) => ({
      ...answer,
      correct: answer.wordId === answer.selectedId,
    }));
    const correct = graded.filter((item) => item.correct).length;
    const total = graded.length;
    const percent = Math.round((correct / total) * 100);

    const previousAttempts = await countVocabAttemptsToday(user.id, QUIZ_MODES);
    const earnedXp = percent >= 70 && previousAttempts < 2 ? XP_REWARDS.vocabQuiz : 0;

    const progress = await applyVocabResults(
      user.id,
      graded.map((item) => ({ wordId: item.wordId, known: item.correct })),
    );

    await recordVocabAttempt(user.id, {
      mode: parsed.data.mode,
      total,
      correct,
      durationSeconds: parsed.data.durationSeconds,
    });

    if (earnedXp > 0) await awardXp(user.id, { xp: earnedXp });

    return NextResponse.json({
      score: correct,
      total,
      percent,
      xpAwarded: earnedXp,
      xpLimitReached: percent >= 70 && earnedXp === 0,
      ...progress,
      results: graded.map((item) => ({
        wordId: item.wordId,
        selectedId: item.selectedId,
        correct: item.correct,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
