import sessionsData from "@/data/listening/sessions.json";
import type { ListeningLevel, ListeningOptionKey, ListeningSession } from "@/types/listening";

export const LISTENING_SESSIONS = sessionsData as ListeningSession[];

const sessionById = new Map(LISTENING_SESSIONS.map((session) => [session.id, session]));

export interface ListeningLevelConfig {
  defaultRate: number;
  pauseMs: number;
  defaultAccent: "en-US" | "en-GB";
}

/** Audio calibration per CEFR level from the Listening Session brief. */
export const LISTENING_LEVEL_CONFIG: Record<ListeningLevel, ListeningLevelConfig> = {
  A1: { defaultRate: 0.78, pauseMs: 700, defaultAccent: "en-US" },
  A2: { defaultRate: 0.86, pauseMs: 550, defaultAccent: "en-US" },
  B1: { defaultRate: 0.95, pauseMs: 450, defaultAccent: "en-US" },
  B2: { defaultRate: 1.0, pauseMs: 350, defaultAccent: "en-US" },
  C1: { defaultRate: 1.05, pauseMs: 300, defaultAccent: "en-US" },
  C2: { defaultRate: 1.1, pauseMs: 250, defaultAccent: "en-US" },
};

export const LISTENING_LEVELS: ListeningLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function getListeningSession(id: string): ListeningSession | null {
  return sessionById.get(id) ?? null;
}

export function getListeningSessionsByLevel(level: ListeningLevel): ListeningSession[] {
  return LISTENING_SESSIONS.filter((session) => session.level === level);
}

export function getListeningPauseMs(level: ListeningLevel): number {
  return LISTENING_LEVEL_CONFIG[level].pauseMs;
}

export function isListeningLevel(value: string): value is ListeningLevel {
  return LISTENING_LEVELS.includes(value as ListeningLevel);
}

export function scoreListeningAnswers(
  session: ListeningSession,
  answers: Record<string, string | undefined>,
): {
  correct: number;
  total: number;
  scorePercent: number;
  results: Array<{
    questionId: string;
    selectedOption: ListeningOptionKey | null;
    correctOption: ListeningOptionKey;
    correct: boolean;
    explanation: string;
  }>;
} {
  const results = session.questions.map((question) => {
    const raw = answers[question.id];
    const selectedOption: ListeningOptionKey | null =
      raw === "A" || raw === "B" || raw === "C" || raw === "D" ? (raw as ListeningOptionKey) : null;
    return {
      questionId: question.id,
      selectedOption,
      correctOption: question.correctOption,
      correct: selectedOption === question.correctOption,
      explanation: question.explanation,
    };
  });
  const correct = results.filter((result) => result.correct).length;
  const total = results.length;
  return {
    correct,
    total,
    scorePercent: total > 0 ? Math.round((correct / total) * 100) : 0,
    results,
  };
}
