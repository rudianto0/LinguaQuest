import { NextResponse } from "next/server";
import { resolveSession } from "@/lib/auth";
import { ApiError, assertSameOrigin, handleApiError } from "@/lib/api";
import { SESSION_IDLE_SECONDS, SESSION_WARNING_SECONDS } from "@/lib/session-config";
import { touchSession } from "@/lib/session";
import type { SessionValidation } from "@/lib/session";

async function requireActiveSession(): Promise<SessionValidation & { user: NonNullable<SessionValidation["user"]> }> {
  const state = await resolveSession();
  if (!state.user) {
    throw new ApiError("Sesi Anda telah berakhir. Silakan login kembali.", 401, {
      code: "SESSION_EXPIRED",
      reason: state.reason,
    });
  }
  if (!state.user.isActive) {
    throw new ApiError("Akun Anda sedang dinonaktifkan oleh admin.", 403);
  }
  return state as SessionValidation & { user: NonNullable<SessionValidation["user"]> };
}

/** Returns the authenticated user plus session deadlines for the idle guard. */
export async function GET() {
  try {
    const state = await requireActiveSession();
    return NextResponse.json({
      user: {
        username: state.user.username,
        displayName: state.user.displayName,
        role: state.user.role,
      },
      idleExpiresAt: state.idleExpiresAt,
      absoluteExpiresAt: state.absoluteExpiresAt,
      idleSeconds: SESSION_IDLE_SECONDS,
      warningSeconds: SESSION_WARNING_SECONDS,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/** Heartbeat: refreshes the idle deadline while the tab is active. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const state = await requireActiveSession();
    if (!state.sessionId) throw new ApiError("Sesi tidak ditemukan.", 401);
    const idleExpiresAt = await touchSession(state.sessionId);
    return NextResponse.json({ ok: true, idleExpiresAt });
  } catch (error) {
    return handleApiError(error);
  }
}
