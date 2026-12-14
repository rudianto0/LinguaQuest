import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSessionToken, verifySessionToken } from "./jwt";
import { LEVEL_ORDER, type LevelCode } from "./level-guard";
import type { LevelCode as LevelCodeType } from "./curriculum/types";

export type SessionUser = User & { maxUnlockedLevel: LevelCodeType; currentLevel: LevelCodeType };

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSessionCookie(user: Pick<User, "id" | "username" | "role">): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    username: user.username,
    role: user.role === "admin" ? "admin" : "user",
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

/** Reads the JWT and loads the DB row. Returns inactive users too. */
export async function getAuthUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const rows = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
  return rows[0] ?? null;
}

/** Real-time status check: inactive users are treated as logged out. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const user = await getAuthUser();
  if (!user || !user.isActive) return null;
  const maxUnlockedLevel = LEVEL_ORDER.includes(user.maxUnlockedLevel as LevelCode)
    ? (user.maxUnlockedLevel as LevelCodeType)
    : "A1";
  const currentLevel = LEVEL_ORDER.includes(user.currentLevel as LevelCode)
    ? (user.currentLevel as LevelCodeType)
    : maxUnlockedLevel;
  return { ...user, maxUnlockedLevel, currentLevel };
}

export function redirectTargetForUser(user: Pick<User, "role" | "placementCompleted" | "mustChangePassword">): string {
  if (user.role === "admin") return "/admin";
  if (!user.placementCompleted) return "/placement";
  if (user.mustChangePassword) return "/profile?forceChange=1";
  return "/learn";
}

/** Server-component guard. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const authUser = await getAuthUser();
    if (authUser && !authUser.isActive) redirect("/login?error=inactive");
    redirect("/login");
  }
  return user;
}

export async function requireStudent(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  if (!user.placementCompleted) redirect("/placement");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/learn");
  return user;
}
