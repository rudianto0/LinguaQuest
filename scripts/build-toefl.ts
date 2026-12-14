import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type {
  ToeflListeningItem,
  ToeflPackage,
  ToeflReadingPassage,
  ToeflStructureItem,
} from "../src/lib/toefl/types";
import { longConversations, shortDialogues, talks } from "./toefl/seeds/listening";
import { structureCompletion, structureErrors } from "./toefl/seeds/structure";
import { readingPassages } from "./toefl/seeds/reading";
import type { GroupSeed, ShortSeed } from "./toefl/seeds/helpers";

function expandShort(seed: ShortSeed, id: string): ToeflListeningItem {
  return {
    id,
    part: "A",
    dialogue: seed.dialogue,
    prompt: seed.question.prompt,
    options: seed.question.options,
    correctOption: seed.question.correctOption,
    explanation: seed.question.explanation,
  };
}

function expandGroup(
  seed: GroupSeed,
  part: "B" | "C",
  idPrefix: string,
  groupId: string,
): ToeflListeningItem[] {
  return seed.questions.map((question, index) => ({
    id: `${idPrefix}-q${index + 1}`,
    part,
    groupId,
    dialogue: seed.dialogue,
    prompt: question.prompt,
    options: question.options,
    correctOption: question.correctOption,
    explanation: question.explanation,
  }));
}

function buildFullListening(): ToeflListeningItem[] {
  const items: ToeflListeningItem[] = [];
  shortDialogues.forEach((seed, index) => {
    items.push(expandShort(seed, `tfull-s1-q${items.length + 1}`));
  });
  longConversations.forEach((seed, index) => {
    const groupId = `tfull-s1-g${index + 1}`;
    items.push(...expandGroup(seed, "B", `tfull-s1-group${index + 1}`, groupId));
  });
  talks.forEach((seed, index) => {
    const groupId = `tfull-s1-g${longConversations.length + index + 1}`;
    items.push(...expandGroup(seed, "C", `tfull-s1-talk${index + 1}`, groupId));
  });
  return items;
}

function buildFullStructure(): ToeflStructureItem[] {
  const seeds = [...structureCompletion.slice(0, 15), ...structureErrors];
  return seeds.map((seed, index) => ({ ...seed, id: `tfull-s2-q${index + 1}` }));
}

function buildFullReading(): ToeflReadingPassage[] {
  let questionNumber = 0;
  return readingPassages.map((passage, passageIndex) => ({
    id: `tfull-s3-p${passageIndex + 1}`,
    title: passage.title,
    text: passage.text,
    questions: passage.questions.map((question) => {
      questionNumber += 1;
      return {
        id: `tfull-s3-q${questionNumber}`,
        questionType: question.questionType,
        prompt: question.prompt,
        options: question.options,
        correctOption: question.correctOption,
        explanation: question.explanation,
      };
    }),
  }));
}

function buildMiniListening(): ToeflListeningItem[] {
  const items: ToeflListeningItem[] = [];
  shortDialogues.slice(0, 8).forEach((seed) => {
    items.push(expandShort(seed, `tmini-s1-q${items.length + 1}`));
  });
  items.push(...expandGroup(longConversations[0], "B", "tmini-s1-group1", "tmini-s1-g1"));
  return items;
}

function buildMiniStructure(): ToeflStructureItem[] {
  const seeds = [...structureCompletion.slice(0, 6), ...structureErrors.slice(0, 5)];
  return seeds.map((seed, index) => ({ ...seed, id: `tmini-s2-q${index + 1}` }));
}

function buildMiniReading(): ToeflReadingPassage[] {
  const source = [readingPassages[0], readingPassages[1]];
  let questionNumber = 0;
  return source.map((passage, passageIndex) => ({
    id: `tmini-s3-p${passageIndex + 1}`,
    title: passage.title,
    text: passage.text,
    questions: passage.questions.slice(0, 6).map((question) => {
      questionNumber += 1;
      return {
        id: `tmini-s3-q${questionNumber}`,
        questionType: question.questionType,
        prompt: question.prompt,
        options: question.options,
        correctOption: question.correctOption,
        explanation: question.explanation,
      };
    }),
  }));
}

const fullListening = buildFullListening();
const fullStructure = buildFullStructure();
const fullReading = buildFullReading();

if (fullListening.length !== 50) throw new Error(`Full listening has ${fullListening.length} items`);
if (fullStructure.length !== 40) throw new Error(`Full structure has ${fullStructure.length} items`);
if (fullReading.reduce((sum, passage) => sum + passage.questions.length, 0) !== 50) {
  throw new Error("Full reading does not have 50 questions");
}

const miniListening = buildMiniListening();
const miniStructure = buildMiniStructure();
const miniReading = buildMiniReading();

if (miniListening.length !== 12) throw new Error(`Mini listening has ${miniListening.length} items`);
if (miniStructure.length !== 11) throw new Error(`Mini structure has ${miniStructure.length} items`);
if (miniReading.reduce((sum, passage) => sum + passage.questions.length, 0) !== 12) {
  throw new Error("Mini reading does not have 12 questions");
}

const full: ToeflPackage = {
  packageId: "toefl-full-1",
  title: "TOEFL ITP Full Simulation #1",
  mode: "full",
  sections: {
    listening: { durationMinutes: 35, items: fullListening },
    structure: { durationMinutes: 25, items: fullStructure },
    reading: { durationMinutes: 55, passages: fullReading },
  },
};

const mini: ToeflPackage = {
  packageId: "toefl-mini-1",
  title: "TOEFL ITP Mini Diagnostic Test #1",
  mode: "mini",
  sections: {
    listening: { durationMinutes: 9, items: miniListening },
    structure: { durationMinutes: 8, items: miniStructure },
    reading: { durationMinutes: 13, passages: miniReading },
  },
};

const dir = join(process.cwd(), "src", "data", "toefl");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "full-1.json"), `${JSON.stringify(full, null, 2)}\n`, "utf8");
writeFileSync(join(dir, "mini-1.json"), `${JSON.stringify(mini, null, 2)}\n`, "utf8");

console.log("TOEFL packages written.");
console.log(
  `Full: S1 ${fullListening.length}, S2 ${fullStructure.length}, S3 ${fullReading.reduce((sum, p) => sum + p.questions.length, 0)}`,
);
console.log(
  `Mini: S1 ${miniListening.length}, S2 ${miniStructure.length}, S3 ${miniReading.reduce((sum, p) => sum + p.questions.length, 0)}`,
);
