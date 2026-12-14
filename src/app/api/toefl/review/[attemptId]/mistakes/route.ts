import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { toeflAttempts } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getToeflPackage } from "@/lib/toefl";
import { findToeflExercise } from "@/lib/toefl/review";
import { recordMistakes } from "@/lib/gamification";

const schema = z.object({
  questionIds: z.array(z.string()).min(1).max(140),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ attemptId: string }> },
) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const { attemptId } = await params;
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Pilih minimal satu soal.", 422);

    const rows = await db
      .select()
      .from(toeflAttempts)
      .where(and(eq(toeflAttempts.id, attemptId), eq(toeflAttempts.userId, user.id)))
      .limit(1);
    const attempt = rows[0];
    if (!attempt) throw new ApiError("Riwayat TOEFL tidak ditemukan.", 404);

    const pkg = getToeflPackage(attempt.packageId);
    if (!pkg) throw new ApiError("Paket TOEFL tidak ditemukan.", 404);

    const mistakes = parsed.data.questionIds.flatMap((questionId) => {
      const found = findToeflExercise(questionId);
      if (!found) return [];
      if (attempt.answers[questionId] === undefined) return [];
      return [{ exerciseId: questionId, levelCode: found.levelCode, unitId: found.unitId }];
    });

    if (mistakes.length === 0) throw new ApiError("Tidak ada soal TOEFL yang valid untuk disimpan.", 422);
    await recordMistakes(user.id, mistakes);

    return NextResponse.json({ added: mistakes.length });
  } catch (error) {
    return handleApiError(error);
  }
}
