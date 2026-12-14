export type LevelCode = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  indoGuide: string;
  meaningId: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleId: string;
  audioUrl?: string | null;
}

export type ExerciseType =
  | "vocab_intro"
  | "audio_match"
  | "multiple_choice"
  | "sentence_builder"
  | "fill_in_blank"
  | "listening_dialogue"
  | "reading_passage";

export interface DialogueLine {
  speaker: "A" | "B" | "Narrator";
  genderHint: "female" | "male";
  text: string;
}

export interface ExerciseItem {
  id: string;
  type: ExerciseType;
  prompt: string;
  audioText?: string;
  audioUrl?: string | null;
  dialogue?: DialogueLine[];
  passage?: string;
  passageTitle?: string;
  vocabCard?: VocabItem;
  options?: string[];
  wordBank?: string[];
  correctAnswer: string | string[];
  explanation: string;
  skillTag: "vocab" | "listening" | "reading" | "grammar";
}

export interface LessonData {
  id: string;
  title: string;
  subtitle: string;
  focus: "vocab" | "listening" | "reading" | "mixed";
  estimatedMinutes: number;
  xpReward: number;
  exercises: ExerciseItem[];
}

export interface UnitExamData {
  passingScore: number;
  questionsPerAttempt: number;
  questionPool: ExerciseItem[];
}

export interface UnitData {
  id: string;
  order: number;
  title: string;
  description: string;
  themeColor: string;
  grammarFocus: string[];
  isLevelCapstone?: boolean;
  lessons: LessonData[];
  exam: UnitExamData;
}

export interface LevelCurriculum {
  level: LevelCode;
  title: string;
  cefrSummary: string;
  units: UnitData[];
}

/** Exercise shape safe to send to the browser (no answers / explanations). */
export type PublicExercise = Omit<ExerciseItem, "correctAnswer" | "explanation">;

export interface PublicLesson {
  id: string;
  title: string;
  subtitle: string;
  focus: LessonData["focus"];
  estimatedMinutes: number;
  xpReward: number;
  level: LevelCode;
  unitId: string;
  unitTitle: string;
  exercises: PublicExercise[];
}

export interface PublicUnit {
  id: string;
  order: number;
  title: string;
  description: string;
  themeColor: string;
  grammarFocus: string[];
  isLevelCapstone: boolean;
  level: LevelCode;
  levelTitle: string;
}
