import { NextResponse } from "next/server";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { createRoom } from "@/lib/minigame-service";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();

    const limit = checkRateLimit(`games:create:${user.id}`, 10, 60_000);
    if (!limit.allowed) {
      throw new ApiError("Terlalu banyak membuat room. Coba lagi sebentar.", 429, {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const result = await createRoom(user);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
