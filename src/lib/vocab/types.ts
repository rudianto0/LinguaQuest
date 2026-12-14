export type VocabCategorySlug = "verbs" | "nouns" | "adjectives" | "adverbs" | "essentials";
export type VocabStatus = "new" | "learning" | "mastered";
export type VocabQuizMode = "word-to-meaning" | "listening" | "flashcard";

export interface VocabWord {
  id: string;
  no: number;
  word: string;
  phonetic: string;
  syllables: string[];
  meaning: string;
  meanings: string[];
  category: VocabCategorySlug;
  group: number;
}

export interface VocabCategory {
  key: number;
  slug: VocabCategorySlug;
  title: string;
  shortTitle: string;
  from: number;
  to: number;
  total: number;
}

export interface VocabBankMeta {
  title: string;
  source: string;
  total: number;
  groupSize: number;
  groups: number;
  extractedAt: string;
}

export interface VocabBank {
  meta: VocabBankMeta;
  categories: VocabCategory[];
  words: VocabWord[];
}

export interface VocabProgressEntry {
  wordId: string;
  status: VocabStatus;
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
}

export type VocabProgressMap = Record<string, VocabProgressEntry>;

export interface VocabSummary {
  total: number;
  mastered: number;
  learning: number;
  newCount: number;
  due: number;
}

export interface VocabReviewResult {
  wordId: string;
  known: boolean;
}

export interface VocabQuizAnswer {
  wordId: string;
  selectedId: string;
}
