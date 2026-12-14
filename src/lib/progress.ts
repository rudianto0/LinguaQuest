import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { dailyActivity, lessonProgress, mistakeBank, unitExamAttempts, userBadges, users } from "@/db/schema";
import type { User } from "@/db/schema";
import { LEVEL_RANK, nextLevel, type LevelCode } from "@/lib/level-guard";
import { addDays, daysBetween, isSameIsoWeek, todayString } from "@/lib/datetime";
import { CURRICULA, findUnit } from "@/lib/curriculum";
import type { LessonData, UnitData } from "@/lib/curriculum/types";

export interface ProgressSnapshot {
  completedLessonIds: Set<string>;
  lessonScores: Map<string, { bestScore: number; attempts: number }>;
  passedUnitIds: Set<string>;
  attemptedUnitIds: Set<string>;
  examBestScores: Map<string, number>;
  badges: Array<{ badgeCode: string; title: string; earnedAt: Date }>;
}

export async function getProgressSnapshot(userId: string): Promise<ProgressSnapshot> {
  const [lessons, exams, badges] = await Promise.all([
    db
      .select({
        lessonId: lessonProgress.lessonId,
        bestScore: lessonProgress.bestScore,
        attempts: lessonProgress.attempts,
      })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId)),
    db
      .select({
        unitId: unitExamAttempts.unitId,
        passed: unitExamAttempts.passed,
        scorePercent: unitExamAttempts.scorePercent,
      })
      .from(unitExamAttempts)
      .where(eq(unitExamAttempts.userId, userId)),
    db
      .select({ badgeCode: userBadges.badgeCode, title: userBadges.title, earnedAt: userBadges.earnedAt })
      .from(userBadges)
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt)),
  ]);

  const completedLessonIds = new Set<string>();
  const lessonScores = new Map<string, { bestScore: number; attempts: number }>();
  for (const row of lessons) {
    completedLessonIds.add(row.lessonId);
    lessonScores.set(row.lessonId, { bestScore: row.bestScore, attempts: row.attempts });
  }

  const passedUnitIds = new Set<string>();
  const attemptedUnitIds = new Set<string>();
  const examBestScores = new Map<string, number>();
  for (const row of exams) {
    attemptedUnitIds.add(row.unitId);
    if (row.passed) passedUnitIds.add(row.unitId);
    examBestScores.set(row.unitId, Math.max(examBestScores.get(row.unitId) ?? 0, row.scorePercent));
  }

  return {
    completedLessonIds,
    lessonScores,
    passedUnitIds,
    attemptedUnitIds,
    examBestScores,
    badges,
  };
}

export interface UnitPathState {
  unit: UnitData;
  locked: boolean;
  lessonsCompleted: number;
  lessonsTotal: number;
  examPassed: boolean;
  examUnlocked: boolean;
  bestExamScore: number | null;
  status: "locked" | "available" | "in_progress" | "completed";
}

export interface LevelPathState {
  level: LevelCode;
  units: UnitPathState[];
  completedUnits: number;
  totalUnits: number;
  percent: number;
}

export function isUnitUnlocked(
  level: LevelCode,
  unit: UnitData,
  maxUnlockedLevel: LevelCode,
  passedUnitIds: Set<string>,
): boolean {
  const targetRank = LEVEL_RANK[level];
  const maxRank = LEVEL_RANK[maxUnlockedLevel];
  if (targetRank > maxRank) return false;
  if (targetRank < maxRank) return true; // Lower levels are open for review.
  if (unit.order === 1) return true;
  const previousUnit = CURRICULA[level].units.find((candidate) => candidate.order === unit.order - 1);
  return previousUnit ? passedUnitIds.has(previousUnit.id) : false;
}

export function buildLevelPath(
  level: LevelCode,
  maxUnlockedLevel: LevelCode,
  snapshot: ProgressSnapshot,
): LevelPathState {
  const curriculum = CURRICULA[level];
  const units: UnitPathState[] = curriculum.units.map((unit) => {
    const locked = !isUnitUnlocked(level, unit, maxUnlockedLevel, snapshot.passedUnitIds);
    const lessonsCompleted = unit.lessons.filter((lesson) => snapshot.completedLessonIds.has(lesson.id)).length;
    const lessonsTotal = unit.lessons.length;
    const examPassed = snapshot.passedUnitIds.has(unit.id);
    const examUnlocked = !locked && lessonsCompleted === lessonsTotal;
    const status: UnitPathState["status"] = examPassed
      ? "completed"
      : locked
        ? "locked"
        : lessonsCompleted > 0
          ? "in_progress"
          : "available";
    return {
      unit,
      locked,
      lessonsCompleted,
      lessonsTotal,
      examPassed,
      examUnlocked,
      bestExamScore: snapshot.examBestScores.get(unit.id) ?? null,
      status,
    };
  });
  const completedUnits = units.filter((unit) => unit.examPassed).length;
  return {
    level,
    units,
    completedUnits,
    totalUnits: units.length,
    percent: units.length > 0 ? Math.round((completedUnits / units.length) * 100) : 0,
  };
}

/** The first unit that should be recommended to the learner. */
export function pickActiveUnit(path: LevelPathState): UnitPathState | null {
  return (
    path.units.find((unit) => unit.status === "in_progress" && !unit.examPassed) ??
    path.units.find((unit) => unit.status === "available") ??
    path.units.find((unit) => !unit.examPassed) ??
    path.units[path.units.length - 1] ??
    null
  );
}

export function completedLessonsForUnit(snapshot: ProgressSnapshot, unit: UnitData): number {
  return unit.lessons.filter((lesson) => snapshot.completedLessonIds.has(lesson.id)).length;
}

export function allLessonsCompleted(snapshot: ProgressSnapshot, unit: UnitData): boolean {
  return unit.lessons.every((lesson: LessonData) => snapshot.completedLessonIds.has(lesson.id));
}

export async function ensureDailyGoalRow(userId: string): Promise<void> {
  const today = todayString();
  await db
    .insert(dailyActivity)
    .values({ userId, activityDate: today, xpEarned: 0, lessonsCompleted: 0, goalMet: false })
    .onConflictDoNothing({ target: [dailyActivity.userId, dailyActivity.activityDate] });
}

export interface DashboardActivity {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  goalMet: boolean;
}

export async function getRecentActivity(userId: string, days = 7): Promise<DashboardActivity[]> {
  const today = todayString();
  const start = addDays(today, -(days - 1));
  const rows = await db
    .select({
      date: dailyActivity.activityDate,
      xpEarned: dailyActivity.xpEarned,
      lessonsCompleted: dailyActivity.lessonsCompleted,
      goalMet: dailyActivity.goalMet,
    })
    .from(dailyActivity)
    .where(and(eq(dailyActivity.userId, userId), sql`${dailyActivity.activityDate} >= ${start}`));
  const map = new Map(rows.map((row) => [row.date, row]));
  const result: DashboardActivity[] = [];
  for (let i = 0; i < days; i += 1) {
    const date = addDays(start, i);
    const row = map.get(date);
    result.push({
      date,
      xpEarned: row?.xpEarned ?? 0,
      lessonsCompleted: row?.lessonsCompleted ?? 0,
      goalMet: row?.goalMet ?? false,
    });
  }
  return result;
}

export async function getTodayActivity(userId: string) {
  const today = todayString();
  const rows = await db
    .select()
    .from(dailyActivity)
    .where(and(eq(dailyActivity.userId, userId), eq(dailyActivity.activityDate, today)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getUnmasteredMistakes(userId: string, limit = 30) {
  return db
    .select()
    .from(mistakeBank)
    .where(and(eq(mistakeBank.userId, userId), eq(mistakeBank.isMastered, false)))
    .orderBy(desc(mistakeBank.lastSeenAt))
    .limit(limit);
}

export async function getMistakeStats(userId: string) {
  const rows = await db
    .select({
      total: sql<number>`count(*)::int`,
      mastered: sql<number>`count(*) filter (where ${mistakeBank.isMastered})::int`,
    })
    .from(mistakeBank)
    .where(eq(mistakeBank.userId, userId));
  const total = rows[0]?.total ?? 0;
  const mastered = rows[0]?.mastered ?? 0;
  return { total, mastered, active: total - mastered };
}

export async function getLevelProgressSummary(userId: string, maxUnlockedLevel: LevelCode) {
  const snapshot = await getProgressSnapshot(userId);
  return {
    snapshot,
    levels: (["A1", "A2", "B1", "B2", "C1", "C2"] as LevelCode[]).map((level) => {
      const path = buildLevelPath(level, maxUnlockedLevel, snapshot);
      const isLocked = LEVEL_RANK[level] > LEVEL_RANK[maxUnlockedLevel];
      return { ...path, locked: isLocked };
    }),
  };
}

export async function getStreakCalendar(userId: string, days = 14): Promise<DashboardActivity[]> {
  return getRecentActivity(userId, days);
}

/**
 * Streak transitions (brief §4.4):
 * - activity today keeps the streak as-is
 * - activity yesterday increments it
 * - a longer break consumes one freeze (if available) instead of resetting
 */
export function nextStreakState(user: Pick<User, "currentStreak" | "longestStreak" | "streakFreezes" | "streakFreezeRefilledAt" | "lastActiveDate">) {
  const today = todayString();
  const refilledAt = user.streakFreezeRefilledAt;
  const weeklyRefill = !refilledAt || !isSameIsoWeek(refilledAt, today);
  let freezes = weeklyRefill ? Math.max(1, user.streakFreezes) : user.streakFreezes;
  if (weeklyRefill) freezes = 1;
  let streak = user.currentStreak;
  let consumedFreeze = false;

  if (!user.lastActiveDate) {
    streak = 1;
  } else {
    const gap = daysBetween(user.lastActiveDate, today);
    if (gap <= 0) {
      streak = Math.max(1, user.currentStreak);
    } else if (gap === 1) {
      streak = user.currentStreak + 1;
    } else if (user.currentStreak > 0 && freezes > 0) {
      freezes -= 1;
      consumedFreeze = true;
      streak = user.currentStreak + 1;
    } else {
      streak = 1;
    }
  }

  return {
    streak,
    longestStreak: Math.max(user.longestStreak, streak),
    freezes,
    freezeRefilledAt: weeklyRefill ? today : refilledAt,
    lastActiveDate: today,
    consumedFreeze,
    refilled: weeklyRefill,
  };
}

export async function setCurrentLevel(userId: string, level: LevelCode, maxUnlockedLevel: LevelCode) {
  if (LEVEL_RANK[level] > LEVEL_RANK[maxUnlockedLevel]) {
    throw new Error("LEVEL_LOCKED");
  }
  await db.update(users).set({ currentLevel: level, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function promoteAfterCapstone(
  user: Pick<User, "id" | "maxUnlockedLevel" | "currentLevel">,
  level: LevelCode,
) {
  if (level !== user.maxUnlockedLevel) return { promoted: false as const };
  const following = nextLevel(level);
  if (!following) {
    return { promoted: false as const, completedMastery: level === "C2" };
  }
  await db
    .update(users)
    .set({ maxUnlockedLevel: following, currentLevel: following, updatedAt: new Date() })
    .where(eq(users.id, user.id));
  return { promoted: true as const, newLevel: following };
}
