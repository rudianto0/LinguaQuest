import bank from "@/data/minigames/quiz-bank-100.json";
import { LEVEL_ORDER, LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import type {
  LeaderboardRow,
  QuizQuestion,
} from "@/lib/minigame-types";

export const QUIZ_BANK = bank as unknown as QuizQuestion[];

const BY_ID = new Map(QUIZ_BANK.map((question) => [question.id, question]));

export function findQuizQuestion(id: string): QuizQuestion | null {
  return BY_ID.get(id) ?? null;
}

export const MINIGAME_RULES = {
  minPlayers: 2,
  maxPlayers: 4,
  totalQuestions: 20,
  questionMs: 12_000,
  /** Extra window after the final question for outbox retries before finalizing. */
  settleMs: 8_000,
  lobbyTtlMs: 2 * 60 * 60 * 1000,
  pollMs: 800,
} as const;

/** Same alphabet as the recovery code: no 0/O/1/I/L ambiguity. */
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

export function normalizeRoomCode(value: string): string {
  return value.trim().toUpperCase();
}

export function isValidRoomCode(value: string): boolean {
  return ROOM_CODE_PATTERN.test(normalizeRoomCode(value));
}

export function generateRoomCode(randomInt: (maxExclusive: number) => number): string {
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

function shuffle<T>(items: T[], randomInt: (maxExclusive: number) => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function midpointRank(levels: LevelCode[]): number {
  if (levels.length === 0) return 1;
  const sum = levels.reduce((total, level) => total + (LEVEL_RANK[level] ?? 1), 0);
  const average = sum / levels.length;
  return Math.min(LEVEL_ORDER.length, Math.max(1, Math.round(average)));
}

export function levelFromRank(rank: number): LevelCode {
  return LEVEL_ORDER[Math.min(LEVEL_ORDER.length, Math.max(1, rank)) - 1];
}

export function targetLevelForPlayers(levels: LevelCode[]): LevelCode {
  return levelFromRank(midpointRank(levels));
}

export interface ReadyState {
  isReady: boolean;
}

/**
 * The host no longer starts the game: it begins as soon as every active player
 * has confirmed the lobby rules and at least the minimum number of players is present.
 */
export function canAutoStart(
  activePlayers: ReadyState[],
  minPlayers: number = MINIGAME_RULES.minPlayers,
): boolean {
  return activePlayers.length >= minPlayers && activePlayers.every((player) => player.isReady);
}

function sampleLevel(level: LevelCode, count: number, randomInt: (maxExclusive: number) => number): string[] {
  const pool = QUIZ_BANK.filter((question) => question.level === level);
  return shuffle(pool, randomInt)
    .slice(0, count)
    .map((question) => question.id);
}

/**
 * Midpoint Band selection from the 100-question bank:
 * - rank 2–5: 12 target + 4 easier + 4 harder
 * - rank 1: 14 A1 + 6 A2
 * - rank 6: 14 C2 + 6 C1
 */
export function selectQuestionIds(
  targetRank: number,
  randomInt: (maxExclusive: number) => number,
): string[] {
  const rank = Math.min(LEVEL_ORDER.length, Math.max(1, targetRank));
  let picks: string[];

  if (rank === 1) {
    picks = [
      ...sampleLevel("A1", 14, randomInt),
      ...sampleLevel("A2", 6, randomInt),
    ];
  } else if (rank === LEVEL_ORDER.length) {
    picks = [
      ...sampleLevel("C2", 14, randomInt),
      ...sampleLevel("C1", 6, randomInt),
    ];
  } else {
    picks = [
      ...sampleLevel(levelFromRank(rank), 12, randomInt),
      ...sampleLevel(levelFromRank(rank - 1), 4, randomInt),
      ...sampleLevel(levelFromRank(rank + 1), 4, randomInt),
    ];
  }

  return shuffle(picks, randomInt);
}

export function pointsForAnswer(isCorrect: boolean, isFirstSubmission: boolean): number {
  if (!isCorrect) return 0;
  return isFirstSubmission ? 11 : 10;
}

export interface ScheduleInput {
  gameStartedAt: Date;
  now: Date;
  totalQuestions?: number;
  questionMs?: number;
  settleMs?: number;
}

export interface GameSchedule {
  phase: "question" | "settling" | "finished";
  currentQuestionIndex: number;
  questionStartedAt: Date | null;
  questionEndsAt: Date | null;
  /** End of the active question, or end of the settle window while settling. */
  phaseEndsAt: Date | null;
  finalizeAt: Date;
  finished: boolean;
}

/** Fixed schedule: every question lasts questionMs, then settleMs, then finish. */
export function resolveGameSchedule(input: ScheduleInput): GameSchedule {
  const total = input.totalQuestions ?? MINIGAME_RULES.totalQuestions;
  const questionMs = input.questionMs ?? MINIGAME_RULES.questionMs;
  const settleMs = input.settleMs ?? MINIGAME_RULES.settleMs;
  const startedAtMs = input.gameStartedAt.getTime();
  const gameMs = total * questionMs;
  const finalizeAtMs = startedAtMs + gameMs + settleMs;
  const finalizeAt = new Date(finalizeAtMs);
  const elapsedMs = Math.max(0, input.now.getTime() - startedAtMs);

  if (elapsedMs < gameMs) {
    const index = Math.min(total - 1, Math.floor(elapsedMs / questionMs));
    const questionStartedAt = new Date(startedAtMs + index * questionMs);
    const questionEndsAt = new Date(startedAtMs + (index + 1) * questionMs);
    return {
      phase: "question",
      currentQuestionIndex: index,
      questionStartedAt,
      questionEndsAt,
      phaseEndsAt: questionEndsAt,
      finalizeAt,
      finished: false,
    };
  }

  if (elapsedMs < gameMs + settleMs) {
    return {
      phase: "settling",
      currentQuestionIndex: Math.max(0, total - 1),
      questionStartedAt: null,
      questionEndsAt: null,
      phaseEndsAt: finalizeAt,
      finalizeAt,
      finished: false,
    };
  }

  return {
    phase: "finished",
    currentQuestionIndex: Math.max(0, total - 1),
    questionStartedAt: null,
    questionEndsAt: null,
    phaseEndsAt: null,
    finalizeAt,
    finished: true,
  };
}

export function questionDeadline(
  gameStartedAt: Date,
  questionIndex: number,
  questionMs: number = MINIGAME_RULES.questionMs,
): Date {
  return new Date(gameStartedAt.getTime() + (questionIndex + 1) * questionMs);
}

export function isLateAnswer(
  gameStartedAt: Date,
  questionIndex: number,
  receivedAt: Date,
  questionMs: number = MINIGAME_RULES.questionMs,
): boolean {
  return receivedAt.getTime() > questionDeadline(gameStartedAt, questionIndex, questionMs).getTime();
}

export interface ScoreRow {
  playerId: string;
  displayName: string;
  level: LevelCode;
  score: number;
  correctCount: number;
  firstBonusCount: number;
  joinedAt: Date;
}

export function rankGamePlayers(players: ScoreRow[]): LeaderboardRow[] {
  const sorted = [...players].sort(
    (a, b) =>
      b.score - a.score ||
      b.firstBonusCount - a.firstBonusCount ||
      a.joinedAt.getTime() - b.joinedAt.getTime() ||
      a.displayName.localeCompare(b.displayName),
  );
  const topScore = sorted[0]?.score ?? 0;
  let previousKey = "";
  let currentRank = 0;

  return sorted.map((player, index) => {
    const key = `${player.score}:${player.firstBonusCount}`;
    if (index === 0 || key !== previousKey) currentRank = index + 1;
    previousKey = key;
    return {
      rank: currentRank,
      playerId: player.playerId,
      displayName: player.displayName,
      level: player.level,
      score: player.score,
      correctCount: player.correctCount,
      firstBonusCount: player.firstBonusCount,
      isChampion: topScore > 0 && player.score === topScore,
    };
  });
}
