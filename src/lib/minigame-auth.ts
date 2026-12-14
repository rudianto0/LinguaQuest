import { ApiError, getApiUser, type ApiUser } from "@/lib/api";

/**
 * Mini games require a completed onboarding so new accounts cannot skip the
 * placement/beginner choice and so their CEFR level is meaningful.
 */
export async function getGameUser(): Promise<ApiUser> {
  const user = await getApiUser();
  if (!user.placementCompleted) {
    throw new ApiError("Selesaikan onboarding terlebih dahulu.", 403, {
      redirectTo: "/onboarding",
    });
  }
  return user;
}
