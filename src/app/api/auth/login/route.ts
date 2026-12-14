import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionId, redirectTargetForUser, setSessionCookie, verifyPassword } from "@/lib/auth";
import { createSession, revokeSession, sessionRequestMeta } from "@/lib/session";
import { ApiError, assertSameOrigin, handleApiError } from "@/lib/api";

const schema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Username wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data login tidak valid.", 422);
    }
    const { username, password } = parsed.data;

    const rows = await db.select().from(users).where(eq(users.username, username)).limit(1);
    const user = rows[0];
    if (!user) throw new ApiError("Username atau password salah.", 401);

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw new ApiError("Username atau password salah.", 401);

    if (!user.isActive) {
      throw new ApiError("Akun Anda sedang dinonaktifkan oleh admin.", 403);
    }

    // New login on this browser supersedes the previous session (if any).
    const previousSessionId = await getSessionId();
    if (previousSessionId) await revokeSession(previousSessionId, "superseded");

    const session = await createSession(user.id, sessionRequestMeta(request));
    await setSessionCookie(user, session.id);
    await db.update(users).set({ updatedAt: new Date() }).where(eq(users.id, user.id));

    return NextResponse.json({
      redirectTo: redirectTargetForUser(user),
      user: { username: user.username, displayName: user.displayName, role: user.role },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
