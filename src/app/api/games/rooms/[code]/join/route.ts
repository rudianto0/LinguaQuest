import { NextResponse } from "next/server";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { joinRoom } from "@/lib/minigame-service";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();
    const { code } = await params;

    const limit = checkRateLimit(`games:join:${user.id}`, 20, 60_000);
    if (!limit.allowed) {
      throw new ApiError("Terlalu banyak percobaan join. Coba lagi sebentar.", 429, {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const result = await joinRoom(user, code);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
