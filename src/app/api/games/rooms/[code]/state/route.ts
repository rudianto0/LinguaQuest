import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { getGameState } from "@/lib/minigame-service";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const user = await getGameUser();
    const { code } = await params;
    const state = await getGameState(user, code);
    return NextResponse.json(state, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
