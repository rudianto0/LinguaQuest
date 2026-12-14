import type { LevelCode } from "./curriculum/types";

export type { LevelCode } from "./curriculum/types";

export const LEVEL_ORDER: LevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const LEVEL_RANK: Record<LevelCode, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export const LEVEL_LABELS: Record<LevelCode, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate",
  B2: "Upper-Intermediate",
  C1: "Advanced",
  C2: "Proficiency",
};

export type PlacementLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export function isLevelCode(value: string): value is LevelCode {
  return LEVEL_ORDER.includes(value as LevelCode);
}

export function canAccessLevel(targetLevel: LevelCode, maxUnlockedLevel: LevelCode): boolean {
  return LEVEL_RANK[targetLevel] <= LEVEL_RANK[maxUnlockedLevel];
}

/** The next level above `level`, or null when already at C2. */
export function nextLevel(level: LevelCode): LevelCode | null {
  const index = LEVEL_ORDER.indexOf(level);
  return index >= 0 && index < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[index + 1] : null;
}

export function isBelowMaxLevel(level: LevelCode, maxUnlockedLevel: LevelCode): boolean {
  return LEVEL_RANK[level] < LEVEL_RANK[maxUnlockedLevel];
}

/** Placement score (0-20) -> starting level per the blueprint. */
export function levelFromPlacementScore(score: number): PlacementLevel {
  if (score <= 4) return "A1";
  if (score <= 8) return "A2";
  if (score <= 12) return "B1";
  if (score <= 16) return "B2";
  return "C1";
}
