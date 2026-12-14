import placementData from "@/data/placement.json";
import type { ExerciseItem, PublicExercise } from "@/lib/curriculum/types";
import type { LevelCode } from "@/lib/level-guard";

export interface PlacementQuestion extends ExerciseItem {
  level: LevelCode;
}

export const PLACEMENT_QUESTIONS = placementData.questions as unknown as PlacementQuestion[];

export const PLACEMENT_TOTAL = PLACEMENT_QUESTIONS.length;

export type PublicPlacementQuestion = PublicExercise;

export function toPublicPlacementQuestion(question: PlacementQuestion): PublicPlacementQuestion {
  const { correctAnswer: _correctAnswer, explanation: _explanation, ...rest } = question;
  const { level: _level, ...publicQuestion } = rest as PlacementQuestion;
  return publicQuestion as PublicPlacementQuestion;
}

export function placementLevelSummary(level: LevelCode): { title: string; description: string } {
  const map: Record<LevelCode, { title: string; description: string }> = {
    A1: {
      title: "Beginner",
      description:
        "You will build the foundations from scratch: greetings, basic nouns, simple sentences, and pronunciation.",
    },
    A2: {
      title: "Elementary",
      description:
        "You are comfortable with everyday sentences. Up next: past stories, plans, and comparisons.",
    },
    B1: {
      title: "Intermediate",
      description:
        "You are ready for narrative tenses, conditionals, passive voice, and longer readings.",
    },
    B2: {
      title: "Upper-Intermediate",
      description:
        "Your skills are already strong. You will sharpen TOEFL-style structure and complex academic texts.",
    },
    C1: {
      title: "Advanced",
      description:
        "The highest level in the Placement Test. You will explore inversion, the subjunctive, and critical reading.",
    },
    C2: {
      title: "Proficiency",
      description:
        "C2 is only unlocked after completing every C1 exam.",
    },
  };
  return map[level];
}
