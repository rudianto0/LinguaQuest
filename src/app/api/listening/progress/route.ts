import { NextResponse } from "next/server";
import { getApiUser, handleApiError, ApiError } from "@/lib/api";
import { onboardingTarget } from "@/lib/onboarding";
import { canAccessLevel, LEVEL_ORDER, type LevelCode } from "@/lib/level-guard";
import { isListeningLevel } from "@/lib/listening";
import { getListeningProgress } from "@/lib/listening/progress";

export async function GET(request: Request) {
  try {
    const user = await getApiUser();
    const target = onboardingTarget(user);
    if (target) {
      throw new ApiError("Selesaikan onboarding terlebih dahulu.", 403, { redirectTo: target });
    }

    const { searchParams } = new URL(request.url);
    const rawLevel = searchParams.get("level") ?? user.currentLevel;
    if (!isListeningLevel(rawLevel) || !LEVEL_ORDER.includes(rawLevel as LevelCode)) {
      throw new ApiError("Level listening tidak valid.", 422);
    }
    if (!canAccessLevel(rawLevel as LevelCode, user.maxUnlockedLevel)) {
      throw new ApiError(
        `Selesaikan dan lulus seluruh ujian di level ${user.maxUnlockedLevel} untuk membuka level ini.`,
        403,
        { maxUnlockedLevel: user.maxUnlockedLevel },
      );
    }

    const progress = await getListeningProgress(user.id, rawLevel);
    return NextResponse.json({
      level: rawLevel,
      completedSessionIds: progress.filter((entry) => entry.completed).map((entry) => entry.sessionId),
      progress,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
