import { and, asc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { userBadges, vocabProgress, vocabQuizAttempts } from "@/db/schema";
import { todayString } from "@/lib/datetime";
import { getVocabWord, VOCAB_META } from "./index";
import type {
  VocabProgressEntry,
  VocabProgressMap,
  VocabReviewResult,
  VocabSummary,
} from "./types";

const BADGES = [
  { code: "vocab-100", title: "100 Kata Pertama", threshold: 100 },
  { code: "vocab-500", title: "500 Kata Dikuasai", threshold: 500 },
  { code: "vocab-1000", title: "Master Bank Kata 1.000", threshold: 1000 },
] as const;

function startOfJakartaDay(now: Date = new Date()): Date {
  return new Date(`${todayString(now)}T00:00:00+07:00`);
}

export async function getVocabProgressMap(userId: string): Promise<VocabProgressMap> {
  const rows = await db.select().from(vocabProgress).where(eq(vocabProgress.userId, userId));
  const map: VocabProgressMap = {};
  for (const row of rows) {
    map[row.wordId] = {
      wordId: row.wordId,
      status: row.status === "mastered" ? "mastered" : row.status === "learning" ? "learning" : "new",
      correctCount: row.correctCount,
      wrongCount: row.wrongCount,
      streak: row.streak,
      lastReviewedAt: row.lastReviewedAt?.toISOString() ?? null,
      nextReviewAt: row.nextReviewAt?.toISOString() ?? null,
    };
  }
  return map;
}

export async function getVocabSummary(userId: string): Promise<VocabSummary> {
  const rows = await db
    .select({
      mastered: sql<number>`count(*) filter (where ${vocabProgress.status} = 'mastered')::int`,
      learning: sql<number>`count(*) filter (where ${vocabProgress.status} = 'learning')::int`,
      due: sql<number>`count(*) filter (where ${vocabProgress.nextReviewAt} is not null and ${vocabProgress.nextReviewAt} <= now())::int`,
      tracked: sql<number>`count(*)::int`,
    })
    .from(vocabProgress)
    .where(eq(vocabProgress.userId, userId));

  const row = rows[0];
  const mastered = row?.mastered ?? 0;
  const learning = row?.learning ?? 0;
  const tracked = row?.tracked ?? 0;
  return {
    total: VOCAB_META.total,
    mastered,
    learning,
    newCount: Math.max(0, VOCAB_META.total - tracked),
    due: row?.due ?? 0,
  };
}

export interface ApplyVocabResult {
  updated: number;
  newlyMastered: number;
  totalMastered: number;
}

export async function applyVocabResults(
  userId: string,
  results: VocabReviewResult[],
): Promise<ApplyVocabResult> {
  const decisions = new Map<string, boolean>();
  for (const result of results) {
    if (!getVocabWord(result.wordId)) continue;
    decisions.set(result.wordId, result.known);
  }
  if (decisions.size === 0) {
    const summary = await getVocabSummary(userId);
    return { updated: 0, newlyMastered: 0, totalMastered: summary.mastered };
  }

  const ids = [...decisions.keys()];
  const existing = await db
    .select()
    .from(vocabProgress)
    .where(and(eq(vocabProgress.userId, userId), inArray(vocabProgress.wordId, ids)));
  const existingByWord = new Map(existing.map((row) => [row.wordId, row]));

  const now = new Date();
  let newlyMastered = 0;

  await db.transaction(async (tx) => {
    for (const [wordId, known] of decisions) {
      const previous = existingByWord.get(wordId);
      const wasMastered = previous?.status === "mastered";
      let streak = previous?.streak ?? 0;
      let status: "learning" | "mastered";
      let nextReviewAt: Date;

      if (known) {
        streak += 1;
        status = streak >= 3 ? "mastered" : "learning";
        nextReviewAt = new Date(now.getTime() + (streak >= 3 ? 7 : streak === 2 ? 3 : 1) * 24 * 60 * 60 * 1000);
      } else {
        streak = 0;
        status = "learning";
        nextReviewAt = new Date(now.getTime() + 10 * 60 * 1000);
      }

      if (status === "mastered" && !wasMastered) newlyMastered += 1;

      await tx
        .insert(vocabProgress)
        .values({
          userId,
          wordId,
          status,
          correctCount: (previous?.correctCount ?? 0) + (known ? 1 : 0),
          wrongCount: (previous?.wrongCount ?? 0) + (known ? 0 : 1),
          streak,
          lastReviewedAt: now,
          nextReviewAt,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [vocabProgress.userId, vocabProgress.wordId],
          set: {
            status,
            correctCount: (previous?.correctCount ?? 0) + (known ? 1 : 0),
            wrongCount: (previous?.wrongCount ?? 0) + (known ? 0 : 1),
            streak,
            lastReviewedAt: now,
            nextReviewAt,
            updatedAt: now,
          },
        });
    }
  });

  const summary = await getVocabSummary(userId);
  await awardVocabBadges(userId, summary.mastered);

  return { updated: decisions.size, newlyMastered, totalMastered: summary.mastered };
}

export async function awardVocabBadges(userId: string, totalMastered: number): Promise<void> {
  const earned = BADGES.filter((badge) => totalMastered >= badge.threshold);
  if (earned.length === 0) return;

  await db
    .insert(userBadges)
    .values(
      earned.map((badge) => ({
        userId,
        badgeCode: badge.code,
        title: badge.title,
      })),
    )
    .onConflictDoNothing({ target: [userBadges.userId, userBadges.badgeCode] });
}

export async function listDueVocabIds(userId: string, limit: number): Promise<string[]> {
  const rows = await db
    .select({ wordId: vocabProgress.wordId })
    .from(vocabProgress)
    .where(
      and(
        eq(vocabProgress.userId, userId),
        lte(vocabProgress.nextReviewAt, new Date()),
      ),
    )
    .orderBy(asc(vocabProgress.nextReviewAt))
    .limit(limit);
  return rows.map((row) => row.wordId);
}

export async function recordVocabAttempt(
  userId: string,
  attempt: { mode: string; total: number; correct: number; durationSeconds: number },
): Promise<void> {
  await db.insert(vocabQuizAttempts).values({
    userId,
    mode: attempt.mode,
    total: attempt.total,
    correct: attempt.correct,
    durationSeconds: Math.max(0, Math.round(attempt.durationSeconds)),
  });
}

export async function countVocabAttemptsToday(userId: string, modes: string[]): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(vocabQuizAttempts)
    .where(
      and(
        eq(vocabQuizAttempts.userId, userId),
        inArray(vocabQuizAttempts.mode, modes),
        gte(vocabQuizAttempts.createdAt, startOfJakartaDay()),
      ),
    );
  return rows[0]?.count ?? 0;
}

/** Ensures the progress map value shape matches the client contract. */
export function toProgressEntry(row: {
  wordId: string;
  status: string;
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastReviewedAt: Date | null;
  nextReviewAt: Date | null;
}): VocabProgressEntry {
  return {
    wordId: row.wordId,
    status: row.status === "mastered" ? "mastered" : row.status === "learning" ? "learning" : "new",
    correctCount: row.correctCount,
    wrongCount: row.wrongCount,
    streak: row.streak,
    lastReviewedAt: row.lastReviewedAt?.toISOString() ?? null,
    nextReviewAt: row.nextReviewAt?.toISOString() ?? null,
  };
}
