import { and, desc, eq, gt, inArray, isNull, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_IDLE_SECONDS,
  SESSION_MAX_PER_USER,
  SESSION_TOUCH_SECONDS,
  type SessionInvalidReason,
  type SessionRevokeReason,
} from "./session-config";

export interface SessionRequestMeta {
  userAgent: string | null;
  ip: string | null;
}

export interface SessionValidation {
  user: User | null;
  sessionId: string | null;
  reason: SessionInvalidReason | null;
  idleExpiresAt: Date | null;
  absoluteExpiresAt: Date | null;
}

export interface CreatedSession {
  id: string;
  expiresAt: Date;
}

const INVALID = (reason: SessionInvalidReason): SessionValidation => ({
  user: null,
  sessionId: null,
  reason,
  idleExpiresAt: null,
  absoluteExpiresAt: null,
});

export function sessionRequestMeta(request: Request): SessionRequestMeta {
  const userAgent = request.headers.get("user-agent")?.slice(0, 255) ?? null;
  const forwarded = request.headers.get("x-forwarded-for");
  const rawIp = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
  return { userAgent: userAgent || null, ip: rawIp.slice(0, 64) || null };
}

/** Creates a session row and enforces the per-user concurrency cap. */
export async function createSession(userId: string, meta: SessionRequestMeta): Promise<CreatedSession> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_SECONDS * 1000);

  const [created] = await db
    .insert(sessions)
    .values({
      userId,
      createdAt: now,
      lastSeenAt: now,
      expiresAt,
      userAgent: meta.userAgent,
      ip: meta.ip,
    })
    .returning({ id: sessions.id, expiresAt: sessions.expiresAt });

  const active = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt), gt(sessions.expiresAt, now)))
    .orderBy(desc(sessions.createdAt));

  const excess = active.slice(SESSION_MAX_PER_USER);
  if (excess.length > 0) {
    await db
      .update(sessions)
      .set({ revokedAt: now, revokedReason: "superseded" })
      .where(inArray(sessions.id, excess.map((row) => row.id)));
  }

  // Opportunistic cleanup: expired rows older than a week are useless.
  await db
    .delete(sessions)
    .where(lt(sessions.expiresAt, new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)));

  return { id: created.id, expiresAt: created.expiresAt };
}

/** Validates a JWT session id against the database, enforcing revocation and idle timeout. */
export async function validateSession(sessionId: string, userId: string): Promise<SessionValidation> {
  const now = new Date();
  const rows = await db
    .select({
      user: users,
      lastSeenAt: sessions.lastSeenAt,
      expiresAt: sessions.expiresAt,
      revokedAt: sessions.revokedAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sessionId), eq(users.id, userId)))
    .limit(1);

  const row = rows[0];
  if (!row) return INVALID("invalid");

  const idleExpiresAt = new Date(row.lastSeenAt.getTime() + SESSION_IDLE_SECONDS * 1000);
  const base = {
    sessionId,
    idleExpiresAt,
    absoluteExpiresAt: row.expiresAt,
  };

  if (row.revokedAt) return { ...base, user: null, reason: "revoked" };

  if (row.expiresAt.getTime() <= now.getTime()) {
    await revokeSession(sessionId, "expired");
    return { ...base, user: null, reason: "expired" };
  }

  if (now.getTime() - row.lastSeenAt.getTime() > SESSION_IDLE_SECONDS * 1000) {
    await revokeSession(sessionId, "idle");
    return { ...base, user: null, reason: "idle" };
  }

  if (now.getTime() - row.lastSeenAt.getTime() >= SESSION_TOUCH_SECONDS * 1000) {
    await db
      .update(sessions)
      .set({ lastSeenAt: now })
      .where(and(eq(sessions.id, sessionId), lt(sessions.lastSeenAt, new Date(now.getTime() - SESSION_TOUCH_SECONDS * 1000))));
    base.idleExpiresAt = new Date(now.getTime() + SESSION_IDLE_SECONDS * 1000);
  }

  return { ...base, user: row.user, reason: null };
}

export async function revokeSession(sessionId: string, reason: SessionRevokeReason): Promise<void> {
  await db
    .update(sessions)
    .set({ revokedAt: new Date(), revokedReason: reason })
    .where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));
}

export async function revokeUserSessions(
  userId: string,
  reason: SessionRevokeReason,
  exceptSessionId?: string,
): Promise<void> {
  await db
    .update(sessions)
    .set({ revokedAt: new Date(), revokedReason: reason })
    .where(
      and(
        eq(sessions.userId, userId),
        isNull(sessions.revokedAt),
        exceptSessionId ? ne(sessions.id, exceptSessionId) : undefined,
      ),
    );
}

/** Refreshes `last_seen_at`; returns the new idle deadline. */
export async function touchSession(sessionId: string): Promise<Date> {
  const now = new Date();
  await db.update(sessions).set({ lastSeenAt: now }).where(eq(sessions.id, sessionId));
  return new Date(now.getTime() + SESSION_IDLE_SECONDS * 1000);
}
