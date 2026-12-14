import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { updateDailyGoal } from "@/lib/gamification";

const schema = z.object({
  dailyGoalXp: z.number().int().refine((value) => [20, 40, 60, 100].includes(value), {
    message: "Daily goal harus 20, 40, 60, atau 100 XP.",
  }).optional(),
  preferredAccent: z.enum(["en-US", "en-GB", "en-AU"]).optional(),
  sfxEnabled: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Data profil tidak valid.", 422);

    const updates: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
    if (parsed.data.preferredAccent) updates.preferredAccent = parsed.data.preferredAccent;
    if (typeof parsed.data.sfxEnabled === "boolean") updates.sfxEnabled = parsed.data.sfxEnabled;

    if (parsed.data.dailyGoalXp) {
      await updateDailyGoal(user.id, parsed.data.dailyGoalXp);
    }
    if (Object.keys(updates).length > 1) {
      await db.update(users).set(updates).where(eq(users.id, user.id));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
