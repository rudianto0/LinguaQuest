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
        "Kamu akan membangun fondasi dari awal: sapaan, kata benda dasar, kalimat sederhana, dan pelafalan.",
    },
    A2: {
      title: "Elementary",
      description:
        "Kamu sudah nyaman dengan kalimat sehari-hari. Fokus berikutnya adalah cerita lampau, rencana, dan perbandingan.",
    },
    B1: {
      title: "Intermediate",
      description:
        "Kamu siap masuk ke narrative tenses, conditionals, passive voice, dan bacaan yang lebih panjang.",
    },
    B2: {
      title: "Upper-Intermediate",
      description:
        "Kemampuanmu sudah kuat. Kamu akan mengasah struktur ala TOEFL dan teks akademik kompleks.",
    },
    C1: {
      title: "Advanced",
      description:
        "Level tertinggi dari Placement Test. Kamu akan mendalami inversion, subjunctive, dan critical reading.",
    },
    C2: {
      title: "Proficiency",
      description:
        "Level C2 hanya terbuka setelah menyelesaikan seluruh ujian C1.",
    },
  };
  return map[level];
}
