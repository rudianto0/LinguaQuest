import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { revokeUserSessions } from "@/lib/session";
import { generateRecoveryCode, normalizeRecoveryCode } from "@/lib/recovery-code";
import { ApiError, assertSameOrigin, handleApiError } from "@/lib/api";

const schema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Username wajib diisi."),
  recoveryCode: z.string().trim().min(1, "Recovery code wajib diisi."),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter.").max(128, "Password maksimal 128 karakter."),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Data pemulihan tidak valid.", 422);
    }
    const { username, recoveryCode, newPassword } = parsed.data;

    const rows = await db.select().from(users).where(eq(users.username, username)).limit(1);
    const user = rows[0];
    if (!user) throw new ApiError("Username atau recovery code tidak cocok.", 401);
    if (!user.isActive) throw new ApiError("Akun Anda sedang dinonaktifkan oleh admin.", 403);

    const normalized = normalizeRecoveryCode(recoveryCode);
    if (normalized.length < 8) throw new ApiError("Format recovery code tidak valid.", 422);
    const valid = await bcrypt.compare(normalized, user.recoveryCodeHash);
    if (!valid) throw new ApiError("Username atau recovery code tidak cocok.", 401);

    const rotated = generateRecoveryCode();
    const [passwordHash, recoveryCodeHash] = await Promise.all([
      hashPassword(newPassword),
      hashPassword(normalizeRecoveryCode(rotated)),
    ]);

    await db
      .update(users)
      .set({
        passwordHash,
        recoveryCodeHash,
        mustChangePassword: false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    // Recovery implies the old sessions may be compromised.
    await revokeUserSessions(user.id, "password_change");

    return NextResponse.json({
      recoveryCode: rotated,
      message: "Password berhasil diperbarui. Simpan recovery code baru kamu.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
