import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { getSessionId, hashPassword, verifyPassword } from "@/lib/auth";
import { revokeUserSessions } from "@/lib/session";

const schema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter.").max(128),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Data password tidak valid.", 422);

    const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
    if (!valid) throw new ApiError("Password saat ini tidak cocok.", 401);
    if (parsed.data.currentPassword === parsed.data.newPassword) {
      throw new ApiError("Password baru harus berbeda dari password saat ini.", 422);
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await db
      .update(users)
      .set({ passwordHash, mustChangePassword: false, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    // Keep the current browser signed in, revoke every other device.
    const currentSessionId = await getSessionId();
    await revokeUserSessions(user.id, "password_change", currentSessionId ?? undefined);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
