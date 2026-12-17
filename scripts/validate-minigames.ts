import { randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  MINIGAME_RULES,
  QUIZ_BANK,
  canAutoStart,
  generateRoomCode,
  isLateAnswer,
  isValidRoomCode,
  levelFromRank,
  midpointRank,
  pointsForAnswer,
  questionDeadline,
  resolveGameSchedule,
  selectQuestionIds,
} from "../src/lib/minigame-engine";
import type { LevelCode } from "../src/lib/level-guard";
import type { QuizOption } from "../src/lib/minigame-types";

const OPTIONS: QuizOption[] = ["A", "B", "C", "D"];
const LEVELS: LevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const EXPECTED: Record<LevelCode, number> = { A1: 16, A2: 17, B1: 17, B2: 17, C1: 17, C2: 16 };

function fail(message: string): never {
  throw new Error(`[minigame] ${message}`);
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) fail(message);
}

const file = join(process.cwd(), "src", "data", "minigames", "quiz-bank-100.json");
const raw = JSON.parse(readFileSync(file, "utf8")) as Array<Record<string, unknown>>;
assert(Array.isArray(raw), "quiz bank must be an array");
assert(raw.length === 100, `expected 100 questions, got ${raw.length}`);
assert(QUIZ_BANK.length === 100, "runtime bank should expose 100 questions");

const ids = new Set<string>();
const counts: Record<string, number> = {};
for (const [index, question] of raw.entries()) {
  const id = question.id;
  const level = question.level;
  assert(typeof id === "string" && id.length > 0, `question ${index} is missing id`);
  assert(!ids.has(id as string), `duplicate id ${id}`);
  ids.add(id as string);
  assert(typeof level === "string" && LEVELS.includes(level as LevelCode), `${id} has invalid level`);
  counts[level as string] = (counts[level as string] ?? 0) + 1;
  assert(typeof question.prompt === "string" && question.prompt.trim().length > 0, `${id} is missing prompt`);
  assert(
    typeof question.explanation === "string" && question.explanation.trim().length > 0,
    `${id} is missing explanation`,
  );
  const options = question.options as Record<string, unknown> | undefined;
  assert(options !== undefined && typeof options === "object", `${id} is missing options`);
  for (const option of OPTIONS) {
    assert(typeof options[option] === "string" && (options[option] as string).trim().length > 0, `${id} option ${option} is empty`);
  }
  assert(new Set(OPTIONS.map((option) => options[option])).size === 4, `${id} has duplicate option text`);
  assert(
    typeof question.correctOption === "string" && OPTIONS.includes(question.correctOption as QuizOption),
    `${id} has invalid correctOption`,
  );
}

for (const level of LEVELS) {
  assert(counts[level] === EXPECTED[level], `expected ${EXPECTED[level]} ${level} questions, got ${counts[level] ?? 0}`);
}

// Midpoint examples from the brief.
assert(midpointRank(["A1", "B1"]) === 2, "A1 + B1 should target A2");
assert(levelFromRank(2) === "A2", "rank 2 should be A2");
assert(midpointRank(["A2", "B1", "C1"]) === 3, "A2 + B1 + C1 should target B1");

// Question selection: 20 unique ids with the documented level mix.
for (let rank = 1; rank <= 6; rank += 1) {
  const selected = selectQuestionIds(rank, randomInt);
  assert(selected.length === MINIGAME_RULES.totalQuestions, `rank ${rank} should select 20 questions`);
  assert(new Set(selected).size === MINIGAME_RULES.totalQuestions, `rank ${rank} selected duplicates`);
  const selectedLevels = selected.map(
    (id) => raw.find((question) => question.id === id)?.level as LevelCode,
  );
  assert(selectedLevels.every(Boolean), `rank ${rank} selected an unknown id`);
  if (rank === 1) {
    assert(selectedLevels.filter((level) => level === "A1").length === 14, "rank 1 needs 14 A1 questions");
    assert(selectedLevels.filter((level) => level === "A2").length === 6, "rank 1 needs 6 A2 questions");
  } else if (rank === 6) {
    assert(selectedLevels.filter((level) => level === "C2").length === 14, "rank 6 needs 14 C2 questions");
    assert(selectedLevels.filter((level) => level === "C1").length === 6, "rank 6 needs 6 C1 questions");
  } else {
    assert(
      selectedLevels.filter((level) => level === levelFromRank(rank)).length === 12,
      `rank ${rank} needs 12 target-level questions`,
    );
    assert(
      selectedLevels.filter((level) => level === levelFromRank(rank - 1)).length === 4,
      `rank ${rank} needs 4 easier questions`,
    );
    assert(
      selectedLevels.filter((level) => level === levelFromRank(rank + 1)).length === 4,
      `rank ${rank} needs 4 harder questions`,
    );
  }
}

// Scoring and room codes.
assert(pointsForAnswer(true, true) === 11, "first correct answer should be worth 11");
assert(pointsForAnswer(true, false) === 10, "later correct answer should be worth 10");
assert(pointsForAnswer(false, true) === 0, "wrong first answer should be worth 0");

for (let index = 0; index < 200; index += 1) {
  const code = generateRoomCode(randomInt);
  assert(isValidRoomCode(code), `generated invalid room code ${code}`);
}
assert(!isValidRoomCode("ABCD1O"), "ambiguous room code should be rejected");

// Timing and ready-gate rules.
assert(MINIGAME_RULES.questionMs === 12_000, "question timer should be 12 seconds");
assert(MINIGAME_RULES.settleMs === 8_000, "finalization settle should be 8 seconds");
assert(!canAutoStart([{ isReady: true }]), "a single ready player cannot start the game");
assert(
  canAutoStart([{ isReady: true }, { isReady: true }]),
  "two ready players should start the game automatically",
);
assert(
  !canAutoStart([{ isReady: true }, { isReady: true }, { isReady: false }]),
  "all active players must be ready before the game starts",
);
assert(!canAutoStart([]), "an empty lobby cannot start");

// Fixed schedule: every question lasts exactly 12s regardless of how many answered.
const start = new Date("2026-01-01T00:00:00.000Z");
const at = (offsetMs: number) => new Date(start.getTime() + offsetMs);
const early = resolveGameSchedule({ gameStartedAt: start, now: at(7_000) });
assert(early.phase === "question" && early.currentQuestionIndex === 0, "7s stays on question 1");
assert(
  early.questionStartedAt?.getTime() === start.getTime() &&
    early.questionEndsAt?.getTime() === at(12_000).getTime(),
  "question 1 window is anchored to the fixed start",
);

const next = resolveGameSchedule({ gameStartedAt: start, now: at(12_000) });
assert(next.phase === "question" && next.currentQuestionIndex === 1, "12s moves to question 2");
assert(
  next.questionStartedAt?.getTime() === at(12_000).getTime(),
  "question 2 starts exactly at the 12 second boundary",
);

const lastQuestion = resolveGameSchedule({ gameStartedAt: start, now: at(20 * 12_000 - 1) });
assert(lastQuestion.currentQuestionIndex === 19, "last millisecond stays on question 20");

const settling = resolveGameSchedule({ gameStartedAt: start, now: at(20 * 12_000) });
assert(settling.phase === "settling", "after question 20 the room enters settle");
assert(
  settling.phaseEndsAt?.getTime() === at(20 * 12_000 + MINIGAME_RULES.settleMs).getTime(),
  "settle ends after settleMs",
);
assert(!settling.finished, "settling room is not finished yet");

const finished = resolveGameSchedule({
  gameStartedAt: start,
  now: at(20 * 12_000 + MINIGAME_RULES.settleMs),
});
assert(finished.finished && finished.phase === "finished", "schedule finishes after settle");

assert(
  questionDeadline(start, 0).getTime() === at(12_000).getTime(),
  "deadline for question 1 is start + questionMs",
);
assert(!isLateAnswer(start, 0, at(12_000)), "answer received on the deadline is on-time");
assert(isLateAnswer(start, 0, at(12_001)), "answer received after the deadline is late");

console.log(
  `✓ minigame bank valid: ${raw.length} questions (${LEVELS.map((level) => `${level}:${counts[level]}`).join(", ")})`,
);
console.log("✓ midpoint, selection, scoring, fixed schedule, ready gate, and room code checks passed");
