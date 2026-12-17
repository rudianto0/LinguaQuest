import type { LevelCode } from "@/lib/level-guard";

export type QuizOption = "A" | "B" | "C" | "D";
export type GameStatus = "waiting" | "playing" | "finished" | "closed";
export type GamePhase = "question" | "settling" | "finished";

export interface QuizQuestion {
  id: string;
  level: LevelCode;
  category: string;
  prompt: string;
  options: Record<QuizOption, string>;
  correctOption: QuizOption;
  explanation: string;
}

export interface GamePlayerPublic {
  playerId: string;
  displayName: string;
  level: LevelCode;
  isHost: boolean;
  isReady: boolean;
  hasAnswered: boolean;
}

export interface LeaderboardRow {
  rank: number;
  playerId: string;
  displayName: string;
  level: LevelCode;
  score: number;
  correctCount: number;
  firstBonusCount: number;
  isChampion: boolean;
}

export interface ReviewQuestion {
  index: number;
  id: string;
  prompt: string;
  options: Record<QuizOption, string>;
  correctOption: QuizOption;
  explanation: string;
  yourSelectedOption: QuizOption | null;
  yourCorrect: boolean | null;
  yourPoints: number;
  yourLate: boolean;
}

export interface GameRules {
  questionMs: number;
  settleMs: number;
  totalQuestions: number;
  minPlayers: number;
  maxPlayers: number;
  pollMs: number;
}

export interface AnswerResult {
  accepted: true;
  alreadyRecorded: boolean;
  questionIndex: number;
  option: QuizOption;
  isLate: boolean;
}

export interface GameStateResponse {
  room: {
    code: string;
    status: GameStatus;
    phase: GamePhase;
    targetLevel: LevelCode;
    currentQuestionIndex: number;
    totalQuestions: number;
    serverNow: string;
    gameStartedAt: string | null;
    questionStartedAt: string | null;
    questionEndsAt: string | null;
    phaseEndsAt: string | null;
    closedReason: string | null;
    rules: GameRules;
    readyCount: number;
    canStart: boolean;
    you: {
      playerId: string;
      isHost: boolean;
      isReady: boolean;
      hasAnswered: boolean;
      selectedOption: QuizOption | null;
    };
    players: GamePlayerPublic[];
    question: {
      id: string;
      prompt: string;
      options: Record<QuizOption, string>;
    } | null;
    leaderboard: LeaderboardRow[] | null;
    review: ReviewQuestion[] | null;
  };
}

export interface RecentMatch {
  roomCode: string;
  targetLevel: LevelCode;
  finishedAt: string;
  score: number;
  correctCount: number;
  firstBonusCount: number;
  rank: number;
  playerCount: number;
}
