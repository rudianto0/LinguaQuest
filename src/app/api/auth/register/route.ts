import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { createSession, sessionRequestMeta } from "@/lib/session";
import { generateRecoveryCode, normalizeRecoveryCode } from "@/lib/recovery-code";
import { assertSameOrigin, handleApiError, ApiError } from "@/lib/api";

const schema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(64, "Nama tampilan maksimal 64 karakter.")
    .regex(/^[\p{L}\p{N} ._'-]+$/u, "Nama tampilan mengandung karakter yang tidak valid."),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username minimal 3 karakter.")
    .max(20, "Username maksimal 20 karakter.")
    .regex(/^[a-z0-9_]+$/, "Username hanya boleh huruf kecil, angka, dan underscore."),
  password: z.string().min(6, "Password minimal 6 karakter.").max(128, "Password maksimal 128 karakter."),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new ApiError(issue?.message ?? "Data pendaftaran tidak valid.", 422, {
        field: issue?.path[0] ?? undefined,
      });
    }
    const { displayName, username, password } = parsed.data;

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
    if (existing.length > 0) {
      throw new ApiError("Username sudah digunakan. Coba username lain.", 409, {
        field: "username",
        code: "USERNAME_TAKEN",
      });
    }

    const recoveryCode = generateRecoveryCode();
    const [passwordHash, recoveryCodeHash] = await Promise.all([
      hashPassword(password),
      hashPassword(normalizeRecoveryCode(recoveryCode)),
    ]);

    let created;
    try {
      const rows = await db
        .insert(users)
        .values({
          username,
          displayName,
          passwordHash,
          recoveryCodeHash,
          role: "user",
          isActive: true,
          placementCompleted: false,
          onboardingPath: null,
          maxUnlockedLevel: "A1",
          currentLevel: "A1",
        })
        .returning({ id: users.id, username: users.username, role: users.role });
      created = rows[0];
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "23505") {
        throw new ApiError("Username sudah digunakan. Coba username lain.", 409, {
          field: "username",
          code: "USERNAME_TAKEN",
        });
      }
      throw error;
    }

    const session = await createSession(created.id, sessionRequestMeta(request));
    await setSessionCookie({ id: created.id, username: created.username, role: created.role }, session.id);

    return NextResponse.json({
      recoveryCode,
      redirectTo: "/onboarding",
      user: { username: created.username, displayName },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
