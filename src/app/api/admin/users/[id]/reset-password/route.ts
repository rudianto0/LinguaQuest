import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiAdmin, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { revokeUserSessions } from "@/lib/session";
import { generateRecoveryCode, normalizeRecoveryCode, RECOVERY_ALPHABET } from "@/lib/recovery-code";

const schema = z.object({
  password: z.string().min(6, "Password sementara minimal 6 karakter.").max(128).optional(),
});

function generateTemporaryPassword(): string {
  let value = "";
  for (let i = 0; i < 8; i += 1) {
    value += RECOVERY_ALPHABET[Math.floor(Math.random() * RECOVERY_ALPHABET.length)];
  }
  return `Lq-${value}`;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await getApiAdmin();
    const { id } = await params;
    if (id === admin.id) throw new ApiError("Gunakan halaman profil untuk mengganti password admin.", 403);

    const body = await request.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Password tidak valid.", 422);

    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const target = rows[0];
    if (!target) throw new ApiError("User tidak ditemukan.", 404);
    if (target.role === "admin") throw new ApiError("Akun admin tidak dapat direset dari panel ini.", 403);

    const temporaryPassword = parsed.data.password ?? generateTemporaryPassword();
    const recoveryCode = generateRecoveryCode();
    const [passwordHash, recoveryCodeHash] = await Promise.all([
      hashPassword(temporaryPassword),
      hashPassword(normalizeRecoveryCode(recoveryCode)),
    ]);

    await db
      .update(users)
      .set({
        passwordHash,
        recoveryCodeHash,
        mustChangePassword: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));

    await revokeUserSessions(id, "admin_reset");

    return NextResponse.json({
      temporaryPassword,
      recoveryCode,
      username: target.username,
      displayName: target.displayName,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
