import bank from "@/data/minigames/quiz-bank-100.json";
import { LEVEL_ORDER, LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import type {
  GamePhase,
  GameStatus,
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
  revealMs: 3_000,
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

export interface GameTiming {
  status: GameStatus;
  phase: GamePhase;
  currentQuestionIndex: number;
  questionStartedAt: Date | null;
  phaseEndsAt: Date | null;
}

export interface AdvanceGameInput extends GameTiming {
  now: Date;
  allAnswered: boolean;
  totalQuestions?: number;
  questionMs?: number;
  revealMs?: number;
}

export interface AdvanceGameResult {
  timing: GameTiming;
  changed: boolean;
  finished: boolean;
}

/**
 * Server-authoritative clock. A single call may skip several questions when
 * nobody polled for a while, and it closes the room after the final reveal.
 */
export function advanceGame(input: AdvanceGameInput): AdvanceGameResult {
  const total = input.totalQuestions ?? MINIGAME_RULES.totalQuestions;
  const questionMs = input.questionMs ?? MINIGAME_RULES.questionMs;
  const revealMs = input.revealMs ?? MINIGAME_RULES.revealMs;

  const timing: GameTiming = {
    status: input.status,
    phase: input.phase,
    currentQuestionIndex: input.currentQuestionIndex,
    questionStartedAt: input.questionStartedAt,
    phaseEndsAt: input.phaseEndsAt,
  };
  let changed = false;
  let allAnswered = input.allAnswered;

  for (let guard = 0; guard < total + 5; guard += 1) {
    if (timing.status !== "playing") break;

    if (timing.phase === "question") {
      const expired =
        Boolean(timing.questionStartedAt) &&
        input.now.getTime() >= (timing.questionStartedAt as Date).getTime() + questionMs;

      if (expired || allAnswered) {
        timing.phase = "reveal";
        timing.phaseEndsAt = new Date(input.now.getTime() + revealMs);
        allAnswered = false;
        changed = true;
        continue;
      }
      break;
    }

    if (timing.phase === "reveal" && timing.phaseEndsAt) {
      if (input.now >= timing.phaseEndsAt) {
        if (timing.currentQuestionIndex + 1 < total) {
          timing.currentQuestionIndex += 1;
          timing.phase = "question";
          timing.questionStartedAt = new Date(input.now.getTime());
          timing.phaseEndsAt = null;
          // "allAnswered" only applies to the question it was computed for. Carrying it
          // over would instantly close the fresh question and skip it to reveal.
          allAnswered = false;
        } else {
          timing.status = "finished";
          timing.phase = "reveal";
        }
        changed = true;
        continue;
      }
    }

    break;
  }

  return { timing, changed, finished: timing.status === "finished" };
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
