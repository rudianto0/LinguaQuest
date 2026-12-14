import type { ExerciseItem } from "@/lib/curriculum/types";
import { TOEFL_PACKAGE_LIST } from "@/lib/toefl";
import type { ToeflOptionKey, ToeflOptions, ToeflPackage } from "@/lib/toefl/types";

function optionsToArray(options: ToeflOptions): string[] {
  return [options.A, options.B, options.C, options.D];
}

/**
 * Converts a TOEFL question into a curriculum-compatible ExerciseItem so the
 * Mistake Bank review runner can re-use the same renderer and grader.
 */
export function findToeflExercise(questionId: string): {
  exercise: ExerciseItem;
  levelCode: string;
  unitId: string;
  packageId: string;
} | null {
  for (const pkg of TOEFL_PACKAGE_LIST) {
    const listening = pkg.sections.listening.items.find((item) => item.id === questionId);
    if (listening) {
      return {
        levelCode: "B2",
        unitId: `toefl:${pkg.packageId}`,
        packageId: pkg.packageId,
        exercise: {
          id: listening.id,
          type: "listening_dialogue",
          prompt: listening.prompt,
          dialogue: listening.dialogue.map((line) => ({
            speaker: line.speaker,
            genderHint: line.genderHint,
            text: line.text,
          })),
          options: optionsToArray(listening.options),
          correctAnswer: listening.options[listening.correctOption],
          explanation: listening.explanation,
          skillTag: "listening",
        },
      };
    }
    const structure = pkg.sections.structure.items.find((item) => item.id === questionId);
    if (structure) {
      const sentence =
        structure.prompt ?? structure.sentenceSegments?.map((segment) => segment.text).join("") ?? "";
      return {
        levelCode: "B2",
        unitId: `toefl:${pkg.packageId}`,
        packageId: pkg.packageId,
        exercise: {
          id: structure.id,
          type: "multiple_choice",
          prompt: structure.prompt ?? `Identify the incorrect part: ${sentence}`,
          options: optionsToArray(structure.options),
          correctAnswer: structure.options[structure.correctOption],
          explanation: structure.explanation,
          skillTag: "grammar",
        },
      };
    }
    for (const passage of pkg.sections.reading.passages) {
      const question = passage.questions.find((item) => item.id === questionId);
      if (question) {
        return {
          levelCode: "B2",
          unitId: `toefl:${pkg.packageId}`,
          packageId: pkg.packageId,
          exercise: {
            id: question.id,
            type: "reading_passage",
            prompt: question.prompt,
            passageTitle: passage.title,
            passage: passage.text,
            options: optionsToArray(question.options),
            correctAnswer: question.options[question.correctOption],
            explanation: question.explanation,
            skillTag: "reading",
          },
        };
      }
    }
  }
  return null;
}

export function getCorrectOption(pkg: ToeflPackage, questionId: string): ToeflOptionKey | null {
  const listening = pkg.sections.listening.items.find((item) => item.id === questionId);
  if (listening) return listening.correctOption;
  const structure = pkg.sections.structure.items.find((item) => item.id === questionId);
  if (structure) return structure.correctOption;
  for (const passage of pkg.sections.reading.passages) {
    const question = passage.questions.find((item) => item.id === questionId);
    if (question) return question.correctOption;
  }
  return null;
}
