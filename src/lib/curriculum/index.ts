import a1 from "@/data/curriculum/a1.json";
import a2 from "@/data/curriculum/a2.json";
import b1 from "@/data/curriculum/b1.json";
import b2 from "@/data/curriculum/b2.json";
import c1 from "@/data/curriculum/c1.json";
import c2 from "@/data/curriculum/c2.json";
import type {
  ExerciseItem,
  LessonData,
  LevelCurriculum,
  PublicExercise,
  PublicLesson,
  PublicUnit,
  UnitData,
} from "./types";
import type { LevelCode } from "../level-guard";

export const CURRICULA = {
  A1: a1 as unknown as LevelCurriculum,
  A2: a2 as unknown as LevelCurriculum,
  B1: b1 as unknown as LevelCurriculum,
  B2: b2 as unknown as LevelCurriculum,
  C1: c1 as unknown as LevelCurriculum,
  C2: c2 as unknown as LevelCurriculum,
} satisfies Record<LevelCode, LevelCurriculum>;

export const ALL_LEVELS: LevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function getLevelCurriculum(level: LevelCode): LevelCurriculum {
  return CURRICULA[level];
}

export interface UnitLocation {
  level: LevelCode;
  unit: UnitData;
}

export interface LessonLocation extends UnitLocation {
  lesson: LessonData;
  lessonIndex: number;
}

const unitIndex = new Map<string, UnitLocation>();
const lessonIndex = new Map<string, LessonLocation>();
const exerciseIndex = new Map<string, { exercise: ExerciseItem; unit: UnitData; level: LevelCode }>();

for (const level of ALL_LEVELS) {
  for (const unit of CURRICULA[level].units) {
    unitIndex.set(unit.id, { level, unit });
    unit.lessons.forEach((lesson, lessonIndexValue) => {
      lessonIndex.set(lesson.id, { level, unit, lesson, lessonIndex: lessonIndexValue });
      for (const exercise of lesson.exercises) {
        exerciseIndex.set(exercise.id, { exercise, unit, level });
      }
    });
    for (const exercise of unit.exam.questionPool) {
      if (!exerciseIndex.has(exercise.id)) {
        exerciseIndex.set(exercise.id, { exercise, unit, level });
      }
    }
  }
}

export function findUnit(unitId: string): UnitLocation | null {
  return unitIndex.get(unitId) ?? null;
}

export function findLesson(lessonId: string): LessonLocation | null {
  return lessonIndex.get(lessonId) ?? null;
}

export function findExercise(exerciseId: string) {
  return exerciseIndex.get(exerciseId) ?? null;
}

export function getUnitLessons(unitId: string): LessonData[] {
  return unitIndex.get(unitId)?.unit.lessons ?? [];
}

/** Strip answer keys before sending an exercise to the browser. */
export function toPublicExercise(exercise: ExerciseItem): PublicExercise {
  const { correctAnswer: _correctAnswer, explanation: _explanation, ...rest } = exercise;
  return rest;
}

/** Strip answer keys from exam questions (no answers, no explanations). */
export function toExamQuestion(exercise: ExerciseItem): PublicExercise {
  return toPublicExercise(exercise);
}

export function toPublicLesson(location: LessonLocation): PublicLesson {
  return {
    id: location.lesson.id,
    title: location.lesson.title,
    subtitle: location.lesson.subtitle,
    focus: location.lesson.focus,
    estimatedMinutes: location.lesson.estimatedMinutes,
    xpReward: location.lesson.xpReward,
    level: location.level,
    unitId: location.unit.id,
    unitTitle: location.unit.title,
    exercises: location.lesson.exercises.map(toPublicExercise),
  };
}

export function toPublicUnit(location: UnitLocation): PublicUnit {
  const { level, unit } = location;
  return {
    id: unit.id,
    order: unit.order,
    title: unit.title,
    description: unit.description,
    themeColor: unit.themeColor,
    grammarFocus: unit.grammarFocus,
    isLevelCapstone: Boolean(unit.isLevelCapstone),
    level,
    levelTitle: CURRICULA[level].title,
  };
}
