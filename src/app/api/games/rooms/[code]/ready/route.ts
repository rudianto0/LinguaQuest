import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { setPlayerReady } from "@/lib/minigame-service";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  ready: z.boolean(),
});

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();
    const { code } = await params;

    const limit = checkRateLimit(`games:ready:${user.id}`, 20, 60_000);
    if (!limit.allowed) {
      throw new ApiError("Terlalu banyak permintaan. Coba lagi sebentar.", 429, {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Status siap tidak valid.", 422);

    const result = await setPlayerReady(user, code, parsed.data.ready);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
