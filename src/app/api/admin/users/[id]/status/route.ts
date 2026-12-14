import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiAdmin, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { revokeUserSessions } from "@/lib/session";

const schema = z.object({ isActive: z.boolean() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await getApiAdmin();
    const { id } = await params;
    if (id === admin.id) throw new ApiError("Admin tidak dapat mengubah status akunnya sendiri.", 403);

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Status tidak valid.", 422);

    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const target = rows[0];
    if (!target) throw new ApiError("User tidak ditemukan.", 404);
    if (target.role === "admin") throw new ApiError("Akun admin tidak dapat diubah dari panel ini.", 403);

    await db.update(users).set({ isActive: parsed.data.isActive, updatedAt: new Date() }).where(eq(users.id, id));

    if (!parsed.data.isActive) await revokeUserSessions(id, "deactivated");

    return NextResponse.json({ ok: true, isActive: parsed.data.isActive });
  } catch (error) {
    return handleApiError(error);
  }
}
