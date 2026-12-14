import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { LEVEL_ORDER, LEVEL_RANK } from "@/lib/level-guard";
import { onboardingTarget } from "@/lib/onboarding";

const schema = z.object({
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
});

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const onboarding = onboardingTarget(user);
    if (onboarding) {
      throw new ApiError("Pilih cara memulai belajarmu terlebih dahulu.", 403, { redirectTo: onboarding });
    }
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Level tidak valid.", 422);

    const target = parsed.data.level;
    if (LEVEL_RANK[target] > LEVEL_RANK[user.maxUnlockedLevel]) {
      throw new ApiError(
        `Selesaikan dan lulus seluruh ujian di level ${user.maxUnlockedLevel} untuk membuka level ini.`,
        403,
        { maxUnlockedLevel: user.maxUnlockedLevel },
      );
    }

    await db.update(users).set({ currentLevel: target, updatedAt: new Date() }).where(eq(users.id, user.id));

    return NextResponse.json({
      ok: true,
      currentLevel: target,
      maxUnlockedLevel: user.maxUnlockedLevel,
      availableLevels: LEVEL_ORDER.filter((level) => LEVEL_RANK[level] <= LEVEL_RANK[user.maxUnlockedLevel]),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
