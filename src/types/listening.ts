export type ListeningFormat = "story" | "conversation";

export type ListeningLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface ListeningLine {
  id: string;
  /** 'Narrator' | 'Maya' | 'Leo' | etc. */
  speaker: string;
  genderHint: "female" | "male";
  /** Optional, used for cross-accent sessions at C1/C2. */
  accentHint?: "en-US" | "en-GB";
  text: string;
  translationId: string;
}

export interface ListeningVocabHighlight {
  word: string;
  ipa: string;
  indoGuide: string;
  meaningId: string;
}

export type ListeningOptionKey = "A" | "B" | "C" | "D";

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: { A: string; B: string; C: string; D: string };
  correctOption: ListeningOptionKey;
  explanation: string;
}

export interface ListeningSession {
  id: string;
  level: ListeningLevel;
  format: ListeningFormat;
  title: string;
  subtitle: string;
  topicTag: string;
  defaultRate: number;
  estimatedMinutes: number;
  audioUrl?: string | null;
  lines: ListeningLine[];
  keyVocab: ListeningVocabHighlight[];
  questions: ListeningQuestion[];
}

export interface ListeningProgressEntry {
  sessionId: string;
  levelCode: ListeningLevel;
  scorePercent: number;
  completed: boolean;
  attempts: number;
  completedAt: string;
}

export interface ListeningCompleteResult {
  sessionId: string;
  level?: ListeningLevel;
  scorePercent: number;
  bestScorePercent?: number;
  correct: number;
  total: number;
  completed?: boolean;
  firstCompletion: boolean;
  attempts?: number;
  xpAwarded: number;
  xpEarned?: number;
  results: Array<{
    questionId: string;
    selectedOption: ListeningOptionKey | null;
    correctOption: ListeningOptionKey;
    correct: boolean;
    explanation: string;
  }>;
  award?: {
    totalXp: number;
    currentStreak: number;
    dailyXp: number;
    dailyGoalXp: number;
    goalMet: boolean;
  } | null;
}
