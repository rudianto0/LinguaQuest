import bankData from "@/data/vocab/bank-1000.json";
import type { VocabBank, VocabCategory, VocabCategorySlug, VocabWord } from "./types";

export const VOCAB_BANK = bankData as VocabBank;
export const VOCAB_WORDS: VocabWord[] = VOCAB_BANK.words;
export const VOCAB_CATEGORIES: VocabCategory[] = VOCAB_BANK.categories;
export const VOCAB_META = VOCAB_BANK.meta;
export const VOCAB_GROUP_SIZE = VOCAB_META.groupSize;
export const VOCAB_GROUP_COUNT = VOCAB_META.groups;

const wordById = new Map(VOCAB_WORDS.map((word) => [word.id, word]));
const categoryBySlug = new Map(VOCAB_CATEGORIES.map((category) => [category.slug, category]));

export function getVocabWord(id: string): VocabWord | null {
  return wordById.get(id) ?? null;
}

export function getVocabCategory(slug: string): VocabCategory | null {
  return categoryBySlug.get(slug as VocabCategorySlug) ?? null;
}

export function getVocabGroup(group: number): VocabWord[] {
  const start = (group - 1) * VOCAB_GROUP_SIZE;
  return VOCAB_WORDS.slice(start, start + VOCAB_GROUP_SIZE);
}

export function groupOfWord(word: VocabWord): number {
  return Math.floor((word.no - 1) / VOCAB_GROUP_SIZE) + 1;
}

export { normalizeVocabText, splitVocabMeanings, chunkWords, buildMeaningOptions } from "./utils";
