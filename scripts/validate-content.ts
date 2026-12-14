import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { ExerciseItem, LevelCurriculum } from "../src/lib/curriculum/types";

const dir = join(process.cwd(), "src", "data", "curriculum");
const files = readdirSync(dir).filter((file) => file.endsWith(".json"));
const problems: string[] = [];
const globalIds = new Set<string>();
let exerciseCount = 0;
let vocabCount = 0;

function check(condition: boolean, message: string) {
  if (!condition) problems.push(message);
}

for (const file of files) {
  const curriculum = JSON.parse(readFileSync(join(dir, file), "utf8")) as LevelCurriculum;
  console.log(`${file}: ${curriculum.units.length} units`);

  for (const unit of curriculum.units) {
    check(unit.lessons.length === 4, `${unit.id}: expected 4 lessons, found ${unit.lessons.length}`);
    check(unit.exam.questionPool.length >= 18, `${unit.id}: exam pool only ${unit.exam.questionPool.length}`);
    check(unit.exam.questionsPerAttempt <= unit.exam.questionPool.length, `${unit.id}: questionsPerAttempt exceeds pool`);
    check(unit.exam.passingScore === 80, `${unit.id}: passing score must be 80`);
    check(Boolean(unit.isLevelCapstone) === (unit.order === curriculum.units.length), `${unit.id}: capstone flag mismatch`);

    const unitIds = new Set<string>();
    for (const lesson of unit.lessons) {
      check(lesson.exercises.length >= 6 && lesson.exercises.length <= 9, `${lesson.id}: ${lesson.exercises.length} exercises`);
      for (const exercise of lesson.exercises) {
        exerciseCount += 1;
        check(!unitIds.has(exercise.id), `${unit.id}: duplicate id ${exercise.id}`);
        check(!globalIds.has(exercise.id), `global duplicate id ${exercise.id}`);
        unitIds.add(exercise.id);
        globalIds.add(exercise.id);
        validateExercise(exercise, problems);
      }
    }
    for (const exercise of unit.exam.questionPool) {
      check(unitIds.has(exercise.id), `${unit.id}: exam item ${exercise.id} not present in lessons`);
      check(exercise.type !== "vocab_intro", `${unit.id}: vocab_intro in exam pool`);
    }
    for (const card of unit.lessons.flatMap((lesson) => lesson.exercises).flatMap((exercise) => (exercise.vocabCard ? [exercise.vocabCard] : []))) {
      vocabCount += 1;
      check(Boolean(card.ipa), `${card.id}: missing IPA`);
      check(Boolean(card.indoGuide), `${card.id}: missing indoGuide`);
      check(Boolean(card.exampleEn), `${card.id}: missing exampleEn`);
    }
  }
}

function validateExercise(exercise: ExerciseItem, issues: string[]) {
  if (exercise.type === "vocab_intro") {
    check(Boolean(exercise.vocabCard), `${exercise.id}: vocab_intro missing card`);
    return;
  }
  if (exercise.type === "sentence_builder") {
    check(Array.isArray(exercise.correctAnswer), `${exercise.id}: builder answer must be an array`);
    const answer = Array.isArray(exercise.correctAnswer) ? exercise.correctAnswer : [];
    const bank = exercise.wordBank ?? [];
    const bankCopy = [...bank].map((word) => word.toLowerCase());
    for (const token of answer) {
      const index = bankCopy.indexOf(token.toLowerCase());
      if (index === -1) {
        issues.push(`${exercise.id}: token "${token}" missing from word bank`);
      } else {
        bankCopy.splice(index, 1);
      }
    }
    check(Boolean(exercise.audioText), `${exercise.id}: builder missing audioText`);
    return;
  }
  if (exercise.type === "listening_dialogue") {
    check((exercise.dialogue?.length ?? 0) >= 2, `${exercise.id}: dialogue too short`);
  }
  if (exercise.type === "reading_passage") {
    check(Boolean(exercise.passage), `${exercise.id}: missing passage`);
    check((exercise.passage?.split(/\s+/).length ?? 0) > 20, `${exercise.id}: passage suspiciously short`);
  }
  const options = exercise.options ?? [];
  check(options.length === 4, `${exercise.id}: expected 4 options, found ${options.length}`);
  check(
    typeof exercise.correctAnswer === "string" && options.includes(exercise.correctAnswer),
    `${exercise.id}: correct answer not in options`,
  );
  check(Boolean(exercise.explanation), `${exercise.id}: missing explanation`);
}

console.log(`\nValidated ${exerciseCount} exercises, ${vocabCount} vocabulary cards across ${files.length} levels.`);
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 80)) console.error(` - ${problem}`);
  process.exit(1);
}
console.log("All curriculum checks passed.");
