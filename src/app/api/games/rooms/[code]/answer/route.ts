import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { submitAnswer } from "@/lib/minigame-service";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  option: z.enum(["A", "B", "C", "D"]),
});

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();
    const { code } = await params;

    // Answers can be revised during the open question, so the budget covers retries.
    const limit = checkRateLimit(`games:answer:${user.id}`, 60, 60_000);
    if (!limit.allowed) {
      throw new ApiError("Terlalu banyak mengirim jawaban. Coba lagi sebentar.", 429, {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Pilihan jawaban tidak valid.", 422);

    const result = await submitAnswer(user, code, parsed.data.option);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
