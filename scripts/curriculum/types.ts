import type { DialogueLine } from "../../src/lib/curriculum/types";

export interface VocabSeed {
  word: string;
  ipa: string;
  indoGuide: string;
  meaningId: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleId: string;
}

export interface GrammarSeed {
  type: "multiple_choice" | "fill_in_blank";
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuestionSeed {
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface DialogueSeed {
  lines: DialogueLine[];
  questions: QuestionSeed[];
}

export interface ReadingSeed {
  title: string;
  text: string;
  questions: QuestionSeed[];
}

export interface UnitSeed {
  id: string;
  title: string;
  description: string;
  themeColor: string;
  grammarFocus: string[];
  isCapstone?: boolean;
  vocab: VocabSeed[];
  grammar: GrammarSeed[];
  dialogue: DialogueSeed;
  reading: ReadingSeed;
}

export interface LevelSeed {
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  title: string;
  cefrSummary: string;
  units: UnitSeed[];
}

export const v = (
  word: string,
  ipa: string,
  indoGuide: string,
  meaningId: string,
  partOfSpeech: string,
  exampleEn: string,
  exampleId: string,
): VocabSeed => ({ word, ipa, indoGuide, meaningId, partOfSpeech, exampleEn, exampleId });

export const mc = (
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
): GrammarSeed => ({ type: "multiple_choice", prompt, options, correctAnswer, explanation });

export const fib = (
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
): GrammarSeed => ({ type: "fill_in_blank", prompt, options, correctAnswer, explanation });

export const q = (
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
): QuestionSeed => ({ prompt, options, correctAnswer, explanation });

export const l = (
  speaker: "A" | "B" | "Narrator",
  genderHint: "female" | "male",
  text: string,
): DialogueLine => ({ speaker, genderHint, text });
