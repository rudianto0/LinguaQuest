import { NextResponse } from "next/server";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { getVocabWord } from "@/lib/vocab";
import { listDueVocabIds } from "@/lib/vocab/progress";

export async function GET(request: Request) {
  try {
    const user = await getApiUser();
    const target = onboardingTarget(user);
    if (target) {
      throw new ApiError("Selesaikan onboarding terlebih dahulu.", 403, { redirectTo: target });
    }

    const rawLimit = Number(new URL(request.url).searchParams.get("limit") ?? 20);
    const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(1, Math.floor(rawLimit))) : 20;

    const ids = await listDueVocabIds(user.id, limit);
    const words = ids
      .map((id) => getVocabWord(id))
      .filter((word): word is NonNullable<typeof word> => Boolean(word))
      .map((word) => ({
        id: word.id,
        no: word.no,
        word: word.word,
        phonetic: word.phonetic,
        syllables: word.syllables,
        meaning: word.meaning,
        meanings: word.meanings,
        category: word.category,
        group: word.group,
      }));

    return NextResponse.json({ words, count: words.length });
  } catch (error) {
    return handleApiError(error);
  }
}
