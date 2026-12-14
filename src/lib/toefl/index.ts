import mini1 from "@/data/toefl/mini-1.json";
import full1 from "@/data/toefl/full-1.json";
import type {
  PublicToeflQuestion,
  PublicToeflReadingQuestion,
  PublicToeflStructureQuestion,
  ToeflAnswers,
  ToeflListeningItem,
  ToeflOptionKey,
  ToeflOptions,
  ToeflPackage,
  ToeflSectionKey,
  ToeflStructureItem,
} from "./types";

const PACKAGES: Record<string, ToeflPackage> = {
  "toefl-mini-1": mini1 as unknown as ToeflPackage,
  "toefl-full-1": full1 as unknown as ToeflPackage,
};

export const TOEFL_PACKAGE_LIST: ToeflPackage[] = Object.values(PACKAGES);

export function getToeflPackage(packageId: string): ToeflPackage | null {
  return PACKAGES[packageId] ?? null;
}

export function sectionTotals(pkg: ToeflPackage): Record<ToeflSectionKey, number> {
  return {
    listening: pkg.sections.listening.items.length,
    structure: pkg.sections.structure.items.length,
    reading: pkg.sections.reading.passages.reduce((sum, passage) => sum + passage.questions.length, 0),
  };
}

export function sectionDuration(pkg: ToeflPackage, section: ToeflSectionKey): number {
  return pkg.sections[section].durationMinutes;
}

export function flattenSection(pkg: ToeflPackage, section: ToeflSectionKey): PublicToeflQuestion[] {
  if (section === "listening") {
    const total = pkg.sections.listening.items.length;
    return pkg.sections.listening.items.map((item, index) => ({
      id: item.id,
      section: "listening",
      part: item.part,
      groupId: item.groupId,
      dialogue: item.dialogue,
      prompt: item.prompt,
      options: item.options,
      number: index + 1,
      total,
    }));
  }
  if (section === "structure") {
    const total = pkg.sections.structure.items.length;
    return pkg.sections.structure.items.map((item, index) => ({
      id: item.id,
      section: "structure",
      part: item.part,
      prompt: item.prompt,
      sentenceSegments: item.sentenceSegments,
      options: item.options,
      number: index + 1,
      total,
    }));
  }
  const questions: PublicToeflReadingQuestion[] = [];
  let number = 0;
  for (const passage of pkg.sections.reading.passages) {
    for (const question of passage.questions) {
      number += 1;
      questions.push({
        id: question.id,
        section: "reading",
        passageId: passage.id,
        passageTitle: passage.title,
        passageText: passage.text,
        questionType: question.questionType,
        prompt: question.prompt,
        options: question.options,
        number,
        total: pkg.sections.reading.passages.reduce((sum, item) => sum + item.questions.length, 0),
      });
    }
  }
  return questions;
}

export function getSectionQuestions(pkg: ToeflPackage, section: ToeflSectionKey): PublicToeflQuestion[] {
  return flattenSection(pkg, section);
}

/** Correct answer lookup for grading (never sent to the browser). */
export function correctOptionFor(pkg: ToeflPackage, questionId: string, section: ToeflSectionKey): ToeflOptionKey | null {
  if (section === "listening") {
    const item = pkg.sections.listening.items.find((question) => question.id === questionId);
    return item?.correctOption ?? null;
  }
  if (section === "structure") {
    const item = pkg.sections.structure.items.find((question) => question.id === questionId);
    return item?.correctOption ?? null;
  }
  for (const passage of pkg.sections.reading.passages) {
    const question = passage.questions.find((item) => item.id === questionId);
    if (question) return question.correctOption;
  }
  return null;
}

export function gradeSection(
  pkg: ToeflPackage,
  section: ToeflSectionKey,
  answers: ToeflAnswers,
): { raw: number; total: number; details: Array<{ questionId: string; correct: boolean; correctOption: ToeflOptionKey | null }> } {
  const questions = getSectionQuestions(pkg, section);
  const details = questions.map((question) => {
    const correctOption = correctOptionFor(pkg, question.id, section);
    return {
      questionId: question.id,
      correct: Boolean(correctOption && answers[question.id] === correctOption),
      correctOption,
    };
  });
  return {
    raw: details.filter((detail) => detail.correct).length,
    total: questions.length,
    details,
  };
}

export function explanationFor(pkg: ToeflPackage, questionId: string): { explanation: string; correction?: string } | null {
  const listening = pkg.sections.listening.items.find((item: ToeflListeningItem) => item.id === questionId);
  if (listening) return { explanation: listening.explanation };
  const structure = pkg.sections.structure.items.find((item: ToeflStructureItem) => item.id === questionId);
  if (structure) return { explanation: structure.explanation, correction: structure.correction };
  for (const passage of pkg.sections.reading.passages) {
    const question = passage.questions.find((item) => item.id === questionId);
    if (question) return { explanation: question.explanation };
  }
  return null;
}

/** Review payload used by /toefl/review/[attemptId]. */
export function buildReview(
  pkg: ToeflPackage,
  answers: ToeflAnswers,
): Array<{
  section: ToeflSectionKey;
  questionId: string;
  correctOption: ToeflOptionKey;
  selectedOption: ToeflOptionKey | null;
  correct: boolean;
  explanation: string;
  correction?: string;
  prompt: string;
  options: ToeflOptions;
  passageTitle?: string;
  passageText?: string;
  dialogue?: ToeflListeningItem["dialogue"];
  parts?: ToeflStructureItem["sentenceSegments"];
  questionType?: string;
}> {
  const review: ReturnType<typeof buildReview> = [];
  for (const item of pkg.sections.listening.items) {
    review.push({
      section: "listening",
      questionId: item.id,
      correctOption: item.correctOption,
      selectedOption: answers[item.id] ?? null,
      correct: answers[item.id] === item.correctOption,
      explanation: item.explanation,
      prompt: item.prompt,
      options: item.options,
      dialogue: item.dialogue,
    });
  }
  for (const item of pkg.sections.structure.items) {
    review.push({
      section: "structure",
      questionId: item.id,
      correctOption: item.correctOption,
      selectedOption: answers[item.id] ?? null,
      correct: answers[item.id] === item.correctOption,
      explanation: item.explanation,
      correction: item.correction,
      prompt: item.prompt ?? item.sentenceSegments?.map((segment) => segment.text).join("") ?? "",
      options: item.options,
      parts: item.sentenceSegments,
    });
  }
  for (const passage of pkg.sections.reading.passages) {
    for (const question of passage.questions) {
      review.push({
        section: "reading",
        questionId: question.id,
        correctOption: question.correctOption,
        selectedOption: answers[question.id] ?? null,
        correct: answers[question.id] === question.correctOption,
        explanation: question.explanation,
        prompt: question.prompt,
        options: question.options,
        passageTitle: passage.title,
        passageText: passage.text,
        questionType: question.questionType,
      });
    }
  }
  return review;
}

export type { PublicToeflStructureQuestion };
