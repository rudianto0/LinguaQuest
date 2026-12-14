import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ToeflOptions, ToeflPackage } from "../src/lib/toefl/types";

const expected = {
  "full-1.json": { listening: 50, structure: 40, reading: 50 },
  "mini-1.json": { listening: 12, structure: 11, reading: 12 },
} as const;

const problems: string[] = [];

for (const [file, counts] of Object.entries(expected)) {
  const pkg = JSON.parse(readFileSync(join(process.cwd(), "src", "data", "toefl", file), "utf8")) as ToeflPackage;
  const ids = new Set<string>();
  const listening = pkg.sections.listening.items.length;
  const structure = pkg.sections.structure.items.length;
  const reading = pkg.sections.reading.passages.reduce((sum, passage) => sum + passage.questions.length, 0);

  if (listening !== counts.listening) problems.push(`${file}: listening ${listening}`);
  if (structure !== counts.structure) problems.push(`${file}: structure ${structure}`);
  if (reading !== counts.reading) problems.push(`${file}: reading ${reading}`);

  const checkOptions = (id: string, options: ToeflOptions, correct: string) => {
    for (const key of ["A", "B", "C", "D"] as const) {
      if (!options[key]?.trim()) problems.push(`${id}: option ${key} empty`);
    }
    if (!["A", "B", "C", "D"].includes(correct)) problems.push(`${id}: invalid correct option ${correct}`);
    if (!ids.has(id)) ids.add(id);
    else problems.push(`${id}: duplicate id`);
  };

  for (const item of pkg.sections.listening.items) {
    checkOptions(item.id, item.options, item.correctOption);
    if (item.dialogue.length < 2) problems.push(`${item.id}: dialogue too short`);
    for (const line of item.dialogue) {
      if (!line.text.trim()) problems.push(`${item.id}: empty dialogue line`);
    }
    if (!item.prompt.trim()) problems.push(`${item.id}: empty prompt`);
  }

  for (const item of pkg.sections.structure.items) {
    checkOptions(item.id, item.options, item.correctOption);
    if (item.part === "B") {
      const labels = (item.sentenceSegments ?? []).filter((segment) => segment.label);
      if (labels.length !== 4) problems.push(`${item.id}: expected 4 labeled segments, found ${labels.length}`);
      if (!labels.some((segment) => segment.label === item.correctOption && segment.underlined)) {
        problems.push(`${item.id}: correct segment not underlined/identified`);
      }
    } else if (!item.prompt?.includes("___")) {
      problems.push(`${item.id}: completion item missing blank`);
    }
  }

  for (const passage of pkg.sections.reading.passages) {
    if (!passage.title || !passage.text) problems.push(`${passage.id}: missing passage content`);
    if (passage.text.split(/\s+/).length < 150) problems.push(`${passage.id}: passage too short`);
    for (const question of passage.questions) {
      checkOptions(question.id, question.options, question.correctOption);
      if (!question.questionType) problems.push(`${question.id}: missing question type`);
      if (!question.explanation) problems.push(`${question.id}: missing explanation`);
    }
  }

  console.log(`${file}: listening ${listening}, structure ${structure}, reading ${reading}`);
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log("All TOEFL checks passed.");
