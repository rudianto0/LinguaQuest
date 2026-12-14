import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { users, type User } from "@/db/schema";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "./jwt";
import { validateSession, type SessionValidation } from "./session";
import { LEVEL_ORDER, type LevelCode } from "./level-guard";
import { onboardingTarget, postAuthPath } from "./onboarding";
import type { LevelCode as LevelCodeType } from "./curriculum/types";

export type SessionUser = User & { maxUnlockedLevel: LevelCodeType; currentLevel: LevelCodeType };

export type { OnboardingPath } from "./onboarding";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSessionCookie(
  user: Pick<User, "id" | "username" | "role">,
  sessionId: string,
): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    username: user.username,
    role: user.role === "admin" ? "admin" : "user",
    sid: sessionId,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/** Reads and validates the JWT + DB session. Inactive users are still returned. */
export async function resolveSession(): Promise<SessionValidation> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) {
    return { user: null, sessionId: null, reason: "invalid", idleExpiresAt: null, absoluteExpiresAt: null };
  }
  const payload = await verifySessionToken(token);
  if (!payload) {
    return { user: null, sessionId: null, reason: "invalid", idleExpiresAt: null, absoluteExpiresAt: null };
  }
  return validateSession(payload.sid, payload.userId);
}

/** Session row plus the payload id, for logout/touch endpoints. */
export async function getSessionId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  return payload?.sid ?? null;
}

/** Reads the JWT and loads the DB row. Returns inactive users too. */
export async function getAuthUser(): Promise<User | null> {
  return (await resolveSession()).user;
}

function withLevels(user: User): SessionUser {
  const maxUnlockedLevel = LEVEL_ORDER.includes(user.maxUnlockedLevel as LevelCode)
    ? (user.maxUnlockedLevel as LevelCodeType)
    : "A1";
  const currentLevel = LEVEL_ORDER.includes(user.currentLevel as LevelCode)
    ? (user.currentLevel as LevelCodeType)
    : maxUnlockedLevel;
  return { ...user, maxUnlockedLevel, currentLevel };
}

/** Real-time status check: inactive users are treated as logged out. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const { user } = await resolveSession();
  if (!user || !user.isActive) return null;
  return withLevels(user);
}

/**
 * Where an authenticated user should land next.
 * Admins go to the panel; users who have not chosen an onboarding path go to
 * the onboarding chooser; placement-path users go to the test.
 */
export function redirectTargetForUser(
  user: Pick<User, "role" | "placementCompleted" | "onboardingPath" | "mustChangePassword">,
): string {
  return postAuthPath(user);
}

/** Returns the onboarding target for users who have not started learning yet. */
export { onboardingTarget };

/** Server-component guard. */
export async function requireUser(): Promise<SessionUser> {
  const { user, reason } = await resolveSession();
  if (!user) redirect(`/api/auth/session/invalid?reason=${reason ?? "invalid"}`);
  if (!user.isActive) redirect("/api/auth/session/invalid?reason=inactive");
  return withLevels(user);
}

export async function requireStudent(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  const target = onboardingTarget(user);
  if (target) redirect(target);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/learn");
  return user;
}
