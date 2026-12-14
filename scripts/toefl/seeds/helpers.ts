import type {
  ToeflDialogueLine,
  ToeflListeningItem,
  ToeflOptionKey,
  ToeflOptions,
} from "../../../src/lib/toefl/types";

export function options(a: string, b: string, c: string, d: string): ToeflOptions {
  return { A: a, B: b, C: c, D: d };
}

export function line(
  speaker: "A" | "B",
  gender: "female" | "male",
  text: string,
): ToeflDialogueLine {
  return { speaker, genderHint: gender, text };
}

export interface QuestionSeed {
  prompt: string;
  options: ToeflOptions;
  correctOption: ToeflOptionKey;
  explanation: string;
}

export function q(
  prompt: string,
  opts: [string, string, string, string],
  correctOption: ToeflOptionKey,
  explanation: string,
): QuestionSeed {
  return { prompt, options: options(...opts), correctOption, explanation };
}

export interface ShortSeed {
  dialogue: ToeflDialogueLine[];
  question: QuestionSeed;
}

export interface GroupSeed {
  dialogue: ToeflDialogueLine[];
  questions: QuestionSeed[];
}

export function short(
  aText: string,
  bText: string,
  question: QuestionSeed,
  genders: { a: "female" | "male"; b: "female" | "male" } = { a: "female", b: "male" },
): ShortSeed {
  return {
    dialogue: [line("A", genders.a, aText), line("B", genders.b, bText)],
    question,
  };
}

export function group(
  lines: ToeflDialogueLine[],
  questions: QuestionSeed[],
): GroupSeed {
  return { dialogue: lines, questions };
}

export type ListeningItemSeed = Omit<ToeflListeningItem, "id">;
