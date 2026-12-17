import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { submitAnswer } from "@/lib/minigame-service";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  option: z.enum(["A", "B", "C", "D"]),
  questionIndex: z.number().int().min(0, "Indeks soal tidak valid."),
});

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();
    const { code } = await params;

    // Idempotent answer retries are expected; keep the budget generous enough
    // for unstable connections while still limiting abusive traffic.
    const limit = checkRateLimit(`games:answer:${user.id}`, 120, 60_000);
    if (!limit.allowed) {
      throw new ApiError("Terlalu banyak mengirim jawaban. Coba lagi sebentar.", 429, {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Pilihan jawaban tidak valid.", 422);

    const result = await submitAnswer(user, code, parsed.data.option, parsed.data.questionIndex);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
