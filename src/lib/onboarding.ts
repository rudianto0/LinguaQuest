import type { User } from "@/db/schema";

export type OnboardingPath = "placement" | "beginner";

type OnboardingUser = Pick<User, "role" | "placementCompleted" | "onboardingPath" | "mustChangePassword">;

/**
 * Returns the onboarding destination for a user who has not started learning yet.
 * `null` means the user is already onboarded (or is an admin).
 */
export function onboardingTarget(user: OnboardingUser): string | null {
  if (user.role === "admin" || user.placementCompleted) return null;
  return user.onboardingPath === "placement" ? "/placement" : "/onboarding";
}

/** Where a freshly authenticated user should land. */
export function postAuthPath(user: OnboardingUser): string {
  if (user.role === "admin") return "/admin";
  const target = onboardingTarget(user);
  if (target) return target;
  if (user.mustChangePassword) return "/profile?forceChange=1";
  return "/learn";
}
