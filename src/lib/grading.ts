import type { ExerciseItem } from "@/lib/curriculum/types";

export type AnswerValue = string | string[] | null | undefined;

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ");
}

export function tokenizeAnswer(value: string | string[]): string[] {
  const tokens = Array.isArray(value) ? value : value.split(/\s+/);
  return tokens.map((token) => normalizeAnswer(token)).filter(Boolean);
}

export function isExerciseCorrect(exercise: ExerciseItem, answer: AnswerValue): boolean {
  if (exercise.type === "vocab_intro") return true;
  if (answer === null || answer === undefined) return false;

  if (exercise.type === "sentence_builder") {
    if (!Array.isArray(answer) || !Array.isArray(exercise.correctAnswer)) return false;
    const given = tokenizeAnswer(answer);
    const expected = tokenizeAnswer(exercise.correctAnswer);
    return given.length === expected.length && given.every((token, index) => token === expected[index]);
  }

  if (Array.isArray(answer)) return false;
  if (Array.isArray(exercise.correctAnswer)) {
    return normalizeAnswer(answer) === normalizeAnswer(exercise.correctAnswer.join(" "));
  }
  return normalizeAnswer(answer) === normalizeAnswer(exercise.correctAnswer);
}

export interface GradedItem {
  exercise: ExerciseItem;
  answer: AnswerValue;
  correct: boolean;
  correctAnswer: string | string[];
  explanation: string;
  skillTag: ExerciseItem["skillTag"];
}

export interface GradeResult {
  score: number;
  correctCount: number;
  total: number;
  perfect: boolean;
  items: GradedItem[];
}

export function gradeExercises(exercises: ExerciseItem[], answers: Record<string, AnswerValue>): GradeResult {
  const scored = exercises.filter((exercise) => exercise.type !== "vocab_intro");
  const items: GradedItem[] = scored.map((exercise) => {
    const answer = answers[exercise.id];
    return {
      exercise,
      answer,
      correct: isExerciseCorrect(exercise, answer),
      correctAnswer: exercise.correctAnswer,
      explanation: exercise.explanation,
      skillTag: exercise.skillTag,
    };
  });
  const correctCount = items.filter((item) => item.correct).length;
  const total = items.length;
  return {
    score: total === 0 ? 100 : Math.round((correctCount / total) * 100),
    correctCount,
    total,
    perfect: total > 0 && correctCount === total,
    items,
  };
}
