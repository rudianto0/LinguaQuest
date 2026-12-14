import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { redirectTargetForUser } from "@/lib/auth";
import { assertSameOrigin, getApiUser, handleApiError } from "@/lib/api";

/**
 * "Start from the beginning": unlocks A1 immediately without a placement test.
 * Idempotent — users who already completed onboarding keep their current level.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();

    if (user.role === "admin") {
      return NextResponse.json({ redirectTo: "/admin", onboardingPath: user.onboardingPath });
    }

    if (!user.placementCompleted) {
      await db
        .update(users)
        .set({
          placementCompleted: true,
          onboardingPath: "beginner",
          placedLevel: null,
          maxUnlockedLevel: "A1",
          currentLevel: "A1",
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, user.id), eq(users.placementCompleted, false)));

      user.placementCompleted = true;
      user.onboardingPath = "beginner";
      user.placedLevel = null;
      user.maxUnlockedLevel = "A1";
      user.currentLevel = "A1";
    }

    return NextResponse.json({
      redirectTo: redirectTargetForUser(user),
      onboardingPath: user.onboardingPath ?? "beginner",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
