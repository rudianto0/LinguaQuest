import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { listeningProgress } from "@/db/schema";
import type { ListeningProgressRow } from "@/db/schema";
import { awardXp, type AwardXpResult } from "@/lib/gamification";
import { XP_REWARDS } from "@/lib/xp";
import type { ListeningLevel, ListeningProgressEntry } from "@/types/listening";
import { getListeningSession } from "./index";

function toEntry(row: ListeningProgressRow): ListeningProgressEntry {
  return {
    sessionId: row.sessionId,
    levelCode: row.levelCode as ListeningLevel,
    scorePercent: row.scorePercent,
    completed: row.completed,
    attempts: row.attempts,
    completedAt: row.completedAt.toISOString(),
  };
}

export async function getListeningProgress(
  userId: string,
  level?: ListeningLevel,
): Promise<ListeningProgressEntry[]> {
  const rows = level
    ? await db
        .select()
        .from(listeningProgress)
        .where(and(eq(listeningProgress.userId, userId), eq(listeningProgress.levelCode, level)))
        .orderBy(desc(listeningProgress.completedAt))
    : await db
        .select()
        .from(listeningProgress)
        .where(eq(listeningProgress.userId, userId))
        .orderBy(desc(listeningProgress.completedAt));
  return rows.map(toEntry);
}

export async function getCompletedListeningSessionIds(
  userId: string,
  level: ListeningLevel,
): Promise<string[]> {
  const rows = await db
    .select({ sessionId: listeningProgress.sessionId })
    .from(listeningProgress)
    .where(
      and(
        eq(listeningProgress.userId, userId),
        eq(listeningProgress.levelCode, level),
        eq(listeningProgress.completed, true),
      ),
    );
  return rows.map((row) => row.sessionId);
}

export async function getListeningProgressForSession(
  userId: string,
  sessionId: string,
): Promise<ListeningProgressEntry | null> {
  const rows = await db
    .select()
    .from(listeningProgress)
    .where(and(eq(listeningProgress.userId, userId), eq(listeningProgress.sessionId, sessionId)))
    .limit(1);
  return rows[0] ? toEntry(rows[0]) : null;
}

export interface CompleteListeningResult {
  firstCompletion: boolean;
  attempts: number;
  bestScorePercent: number;
  xpAwarded: number;
  award: AwardXpResult | null;
}

/**
 * Stores a listening session result. The insert-or-conflict path keeps the
 * first-completion XP claim race-free even if two tabs submit together.
 */
export async function completeListeningSession(
  userId: string,
  sessionId: string,
  level: ListeningLevel,
  scorePercent: number,
): Promise<CompleteListeningResult> {
  const session = getListeningSession(sessionId);
  if (!session) throw new Error("LISTENING_SESSION_NOT_FOUND");

  const safeScore = Math.max(0, Math.min(100, Math.round(scorePercent)));

  const outcome = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(listeningProgress)
      .values({
        userId,
        sessionId,
        levelCode: level,
        scorePercent: safeScore,
        completed: true,
        attempts: 1,
      })
      .onConflictDoNothing({
        target: [listeningProgress.userId, listeningProgress.sessionId],
      })
      .returning({ id: listeningProgress.id });

    if (inserted.length > 0) {
      return { firstCompletion: true, attempts: 1, bestScorePercent: safeScore };
    }

    const updated = await tx
      .update(listeningProgress)
      .set({
        levelCode: level,
        scorePercent: sql`greatest(${listeningProgress.scorePercent}, ${safeScore})`,
        completed: true,
        attempts: sql`${listeningProgress.attempts} + 1`,
        completedAt: new Date(),
      })
      .where(
        and(eq(listeningProgress.userId, userId), eq(listeningProgress.sessionId, sessionId)),
      )
      .returning({
        attempts: listeningProgress.attempts,
        scorePercent: listeningProgress.scorePercent,
      });

    return {
      firstCompletion: false,
      attempts: updated[0]?.attempts ?? 1,
      bestScorePercent: updated[0]?.scorePercent ?? safeScore,
    };
  });

  if (!outcome.firstCompletion) {
    return {
      firstCompletion: false,
      attempts: outcome.attempts,
      bestScorePercent: outcome.bestScorePercent,
      xpAwarded: 0,
      award: null,
    };
  }

  const award = await awardXp(userId, { xp: XP_REWARDS.listeningSession, lessons: 0 });
  return {
    firstCompletion: true,
    attempts: outcome.attempts,
    bestScorePercent: outcome.bestScorePercent,
    xpAwarded: XP_REWARDS.listeningSession,
    award,
  };
}
