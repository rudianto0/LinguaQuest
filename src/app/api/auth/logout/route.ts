import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionId } from "@/lib/auth";
import { revokeSession } from "@/lib/session";
import { assertSameOrigin, handleApiError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const sessionId = await getSessionId();
    if (sessionId) await revokeSession(sessionId, "logout");
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
