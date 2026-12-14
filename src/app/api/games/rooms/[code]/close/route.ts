import { NextResponse } from "next/server";
import { assertSameOrigin, handleApiError } from "@/lib/api";
import { getGameUser } from "@/lib/minigame-auth";
import { closeRoom } from "@/lib/minigame-service";

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getGameUser();
    const { code } = await params;
    const result = await closeRoom(user, code);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
