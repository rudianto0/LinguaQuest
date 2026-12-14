import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { VocabBank } from "../src/lib/vocab/types";

const bank = JSON.parse(
  readFileSync(join(process.cwd(), "src", "data", "vocab", "bank-1000.json"), "utf8"),
) as VocabBank;

const problems: string[] = [];
const check = (condition: boolean, message: string) => {
  if (!condition) problems.push(message);
};

check(bank.meta.total === 1000, `meta.total expected 1000, got ${bank.meta.total}`);
check(bank.meta.groupSize === 20, `meta.groupSize expected 20, got ${bank.meta.groupSize}`);
check(bank.meta.groups === 50, `meta.groups expected 50, got ${bank.meta.groups}`);
check(bank.words.length === 1000, `expected 1000 words, got ${bank.words.length}`);
check(bank.categories.length === 5, `expected 5 categories, got ${bank.categories.length}`);

const ids = new Set<string>();
const numbers = new Set<number>();
const groupCounts = new Map<number, number>();
const categorySlugs = new Set(bank.categories.map((category) => category.slug));
const categoryTotals = new Map<string, number>();

for (const word of bank.words) {
  check(!ids.has(word.id), `duplicate id ${word.id}`);
  ids.add(word.id);
  check(!numbers.has(word.no), `duplicate number ${word.no}`);
  numbers.add(word.no);
  check(word.id === `v${String(word.no).padStart(4, "0")}`, `id/number mismatch for ${word.id}`);
  check(Boolean(word.word.trim()), `empty word for #${word.no}`);
  check(Boolean(word.phonetic.trim()), `empty phonetic for ${word.word}`);
  check(word.meanings.length > 0, `empty meanings for ${word.word}`);
  check(word.meaning === word.meanings.join(" / "), `meaning mismatch for ${word.word}`);
  check(categorySlugs.has(word.category), `unknown category ${word.category} for ${word.word}`);
  check(word.group >= 1 && word.group <= 50, `invalid group ${word.group} for ${word.word}`);
  check(/^[A-Za-z ]+$/.test(word.word), `unexpected characters in word "${word.word}"`);
  check(/^[A-Za-z -]+$/.test(word.phonetic), `unexpected characters in phonetic "${word.phonetic}"`);

  groupCounts.set(word.group, (groupCounts.get(word.group) ?? 0) + 1);
  categoryTotals.set(word.category, (categoryTotals.get(word.category) ?? 0) + 1);
}

for (let number = 1; number <= 1000; number += 1) {
  check(numbers.has(number), `missing word number ${number}`);
}

for (let group = 1; group <= 50; group += 1) {
  check(groupCounts.get(group) === 20, `group ${group} has ${groupCounts.get(group) ?? 0} words, expected 20`);
}

for (const category of bank.categories) {
  check(
    categoryTotals.get(category.slug) === category.total,
    `${category.slug}: expected ${category.total}, got ${categoryTotals.get(category.slug) ?? 0}`,
  );
}

if (problems.length > 0) {
  console.error(`Vocab bank validation failed with ${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 40)) console.error(`- ${problem}`);
  process.exit(1);
}

console.log("✓ vocab bank: 1000 words, 50 groups of 20, 5 categories");
console.log(
  `  categories: ${bank.categories.map((category) => `${category.slug} (${category.total})`).join(", ")}`,
);
