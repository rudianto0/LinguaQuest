import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { dailyActivity, mistakeBank, userBadges, users } from "@/db/schema";
import type { User } from "@/db/schema";
import { nextStreakState } from "@/lib/progress";
import { todayString } from "@/lib/datetime";
import type { UnitData } from "@/lib/curriculum/types";
import { XP_REWARDS, dailyGoalLabel, recommendedGoalMinutes } from "@/lib/xp";

export { XP_REWARDS, dailyGoalLabel, recommendedGoalMinutes };

export interface AwardXpResult {
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  dailyXp: number;
  dailyGoalXp: number;
  goalMet: boolean;
  streakRefilled: boolean;
  freezeConsumed: boolean;
}

export async function awardXp(
  userId: string,
  options: { xp: number; lessons?: number },
): Promise<AwardXpResult> {
  const xp = Math.max(0, Math.round(options.xp));
  const lessons = Math.max(0, Math.round(options.lessons ?? 0));
  const today = todayString();

  return db.transaction(async (tx) => {
    const rows = await tx.select().from(users).where(eq(users.id, userId)).limit(1);
    const user = rows[0];
    if (!user) throw new Error("USER_NOT_FOUND");

    const streak = nextStreakState(user);
    const nextTotalXp = user.totalXp + xp;

    await tx
      .update(users)
      .set({
        totalXp: nextTotalXp,
        currentStreak: streak.streak,
        longestStreak: streak.longestStreak,
        streakFreezes: streak.freezes,
        streakFreezeRefilledAt: streak.freezeRefilledAt,
        lastActiveDate: streak.lastActiveDate,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    await tx
      .insert(dailyActivity)
      .values({
        userId,
        activityDate: today,
        xpEarned: xp,
        lessonsCompleted: lessons,
        goalMet: xp >= user.dailyGoalXp,
      })
      .onConflictDoUpdate({
        target: [dailyActivity.userId, dailyActivity.activityDate],
        set: {
          xpEarned: sql`${dailyActivity.xpEarned} + excluded.xp_earned`,
          lessonsCompleted: sql`${dailyActivity.lessonsCompleted} + excluded.lessons_completed`,
          goalMet: sql`(${dailyActivity.xpEarned} + excluded.xp_earned) >= ${user.dailyGoalXp}`,
        },
      });

    const activityRows = await tx
      .select()
      .from(dailyActivity)
      .where(and(eq(dailyActivity.userId, userId), eq(dailyActivity.activityDate, today)))
      .limit(1);
    const activity = activityRows[0];

    return {
      totalXp: nextTotalXp,
      currentStreak: streak.streak,
      longestStreak: streak.longestStreak,
      streakFreezes: streak.freezes,
      dailyXp: activity?.xpEarned ?? xp,
      dailyGoalXp: user.dailyGoalXp,
      goalMet: activity?.goalMet ?? xp >= user.dailyGoalXp,
      streakRefilled: streak.refilled,
      freezeConsumed: streak.consumedFreeze,
    };
  });
}

export async function awardBadge(userId: string, badgeCode: string, title: string): Promise<void> {
  await db
    .insert(userBadges)
    .values({ userId, badgeCode, title })
    .onConflictDoNothing({ target: [userBadges.userId, userBadges.badgeCode] });
}

export async function awardUnitBadge(userId: string, unit: UnitData): Promise<void> {
  await awardBadge(userId, `unit:${unit.id}`, `Unit Master: ${unit.title}`);
}

export async function awardC2MasterBadge(userId: string): Promise<void> {
  await awardBadge(userId, "cefr:c2", "CEFR C2 Master");
}

export interface MistakeInput {
  exerciseId: string;
  levelCode: string;
  unitId: string;
}

export async function recordMistakes(userId: string, mistakes: MistakeInput[]): Promise<void> {
  if (mistakes.length === 0) return;
  const deduped = new Map<string, MistakeInput>();
  for (const mistake of mistakes) deduped.set(mistake.exerciseId, mistake);
  const rows = Array.from(deduped.values());

  await db
    .insert(mistakeBank)
    .values(
      rows.map((row) => ({
        userId,
        exerciseId: row.exerciseId,
        levelCode: row.levelCode,
        unitId: row.unitId,
        wrongCount: 1,
        consecutiveCorrect: 0,
        isMastered: false,
        lastSeenAt: new Date(),
      })),
    )
    .onConflictDoUpdate({
      target: [mistakeBank.userId, mistakeBank.exerciseId],
      set: {
        wrongCount: sql`${mistakeBank.wrongCount} + 1`,
        consecutiveCorrect: 0,
        isMastered: false,
        lastSeenAt: new Date(),
        levelCode: sql`excluded.level_code`,
        unitId: sql`excluded.unit_id`,
      },
    });
}

export async function recordReviewOutcome(
  userId: string,
  outcomes: Array<{ exerciseId: string; correct: boolean }>,
): Promise<{ mastered: number; remaining: number }> {
  let masteredCount = 0;

  await db.transaction(async (tx) => {
    for (const outcome of outcomes) {
      const rows = await tx
        .select()
        .from(mistakeBank)
        .where(and(eq(mistakeBank.userId, userId), eq(mistakeBank.exerciseId, outcome.exerciseId)))
        .limit(1);
      const row = rows[0];
      if (!row) continue;
      if (outcome.correct) {
        const consecutive = row.consecutiveCorrect + 1;
        const isMastered = consecutive >= 2;
        if (isMastered && !row.isMastered) masteredCount += 1;
        await tx
          .update(mistakeBank)
          .set({ consecutiveCorrect: consecutive, isMastered, lastSeenAt: new Date() })
          .where(eq(mistakeBank.id, row.id));
      } else {
        await tx
          .update(mistakeBank)
          .set({
            consecutiveCorrect: 0,
            isMastered: false,
            wrongCount: row.wrongCount + 1,
            lastSeenAt: new Date(),
          })
          .where(eq(mistakeBank.id, row.id));
      }
    }
  });

  const remainingRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(mistakeBank)
    .where(and(eq(mistakeBank.userId, userId), eq(mistakeBank.isMastered, false)));

  return { mastered: masteredCount, remaining: remainingRows[0]?.count ?? 0 };
}

export async function updateDailyGoal(userId: string, goalXp: number): Promise<void> {
  const today = todayString();
  await db.update(users).set({ dailyGoalXp: goalXp, updatedAt: new Date() }).where(eq(users.id, userId));
  await db
    .update(dailyActivity)
    .set({ goalMet: sql`${dailyActivity.xpEarned} >= ${goalXp}` })
    .where(and(eq(dailyActivity.userId, userId), eq(dailyActivity.activityDate, today)));
}

export async function markReviewDay(userId: string): Promise<boolean> {
  const today = todayString();
  const rows = await db
    .select({ lastReviewDate: users.lastReviewDate })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (rows[0]?.lastReviewDate === today) return false;
  await db.update(users).set({ lastReviewDate: today, updatedAt: new Date() }).where(eq(users.id, userId));
  return true;
}

export function isUserActiveToday(user: Pick<User, "lastActiveDate">): boolean {
  return user.lastActiveDate === todayString();
}
