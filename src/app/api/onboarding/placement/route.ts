import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { redirectTargetForUser } from "@/lib/auth";
import { assertSameOrigin, getApiUser, handleApiError } from "@/lib/api";

/** Persists the "take the placement test" choice so refreshes land back on the test. */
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
        .set({ onboardingPath: "placement", updatedAt: new Date() })
        .where(eq(users.id, user.id));
      user.onboardingPath = "placement";
    }

    return NextResponse.json({
      redirectTo: user.placementCompleted ? redirectTargetForUser(user) : "/placement",
      onboardingPath: "placement",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
