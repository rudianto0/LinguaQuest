export type ToeflOptionKey = "A" | "B" | "C" | "D";
export type ToeflSectionKey = "listening" | "structure" | "reading";

export interface ToeflOptions {
  A: string;
  B: string;
  C: string;
  D: string;
}

export interface ToeflDialogueLine {
  speaker: "A" | "B";
  genderHint: "female" | "male";
  text: string;
}

export interface ToeflListeningItem {
  id: string;
  part: "A" | "B" | "C";
  groupId?: string;
  dialogue: ToeflDialogueLine[];
  prompt: string;
  options: ToeflOptions;
  correctOption: ToeflOptionKey;
  explanation: string;
}

export interface ToeflSegment {
  text: string;
  label?: ToeflOptionKey;
  underlined?: boolean;
}

export interface ToeflStructureItem {
  id: string;
  part: "A" | "B";
  prompt?: string;
  sentenceSegments?: ToeflSegment[];
  options: ToeflOptions;
  correctOption: ToeflOptionKey;
  correction?: string;
  explanation: string;
}

export interface ToeflReadingQuestion {
  id: string;
  questionType: string;
  prompt: string;
  options: ToeflOptions;
  correctOption: ToeflOptionKey;
  explanation: string;
}

export interface ToeflReadingPassage {
  id: string;
  title: string;
  text: string;
  questions: ToeflReadingQuestion[];
}

export interface ToeflPackage {
  packageId: string;
  title: string;
  mode: "mini" | "full";
  sections: {
    listening: { durationMinutes: number; items: ToeflListeningItem[] };
    structure: { durationMinutes: number; items: ToeflStructureItem[] };
    reading: { durationMinutes: number; passages: ToeflReadingPassage[] };
  };
}

export interface PublicToeflListeningQuestion {
  id: string;
  section: "listening";
  part: "A" | "B" | "C";
  groupId?: string;
  dialogue: ToeflDialogueLine[];
  prompt: string;
  options: ToeflOptions;
  number: number;
  total: number;
}

export interface PublicToeflStructureQuestion {
  id: string;
  section: "structure";
  part: "A" | "B";
  prompt?: string;
  sentenceSegments?: ToeflSegment[];
  options: ToeflOptions;
  number: number;
  total: number;
}

export interface PublicToeflReadingQuestion {
  id: string;
  section: "reading";
  passageId: string;
  passageTitle: string;
  passageText: string;
  questionType: string;
  prompt: string;
  options: ToeflOptions;
  number: number;
  total: number;
}

export type PublicToeflQuestion =
  | PublicToeflListeningQuestion
  | PublicToeflStructureQuestion
  | PublicToeflReadingQuestion;

export type ToeflAnswers = Record<string, ToeflOptionKey | null>;

export type ToeflMode = "mini" | "full" | "practice";
