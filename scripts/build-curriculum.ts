import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildLevel } from "./curriculum/builder";
import { a1 } from "./curriculum/seeds/a1";
import { a2 } from "./curriculum/seeds/a2";
import { b1 } from "./curriculum/seeds/b1";
import { b2 } from "./curriculum/seeds/b2";
import { c1 } from "./curriculum/seeds/c1";
import { c2 } from "./curriculum/seeds/c2";
import type { LevelSeed } from "./curriculum/types";

const seeds: LevelSeed[] = [a1, a2, b1, b2, c1, c2];
const outputDir = join(process.cwd(), "src", "data", "curriculum");
mkdirSync(outputDir, { recursive: true });

let totalUnits = 0;
let totalExercises = 0;
let totalVocab = 0;

for (const seed of seeds) {
  const curriculum = buildLevel(seed);
  const fileName = `${seed.level.toLowerCase()}.json`;
  writeFileSync(join(outputDir, fileName), `${JSON.stringify(curriculum, null, 2)}\n`, "utf8");
  const exercises = curriculum.units.reduce(
    (sum, unit) => sum + unit.lessons.reduce((lessonSum, lesson) => lessonSum + lesson.exercises.length, 0),
    0,
  );
  const vocab = seed.units.reduce((sum, unit) => sum + unit.vocab.length, 0);
  totalUnits += curriculum.units.length;
  totalExercises += exercises;
  totalVocab += vocab;
  console.log(
    `✓ ${seed.level}: ${curriculum.units.length} units, ${exercises} lesson exercises, ${curriculum.units.reduce(
      (sum, unit) => sum + unit.exam.questionPool.length,
      0,
    )} exam-pool items`,
  );
}

console.log(`\nCurriculum written to ${outputDir}`);
console.log(`Totals: ${totalUnits} units, ${totalExercises} exercises, ${totalVocab} vocabulary cards.`);
