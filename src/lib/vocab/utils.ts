import type { VocabCategorySlug, VocabWord } from "./types";

/** Lowercased, punctuation-free text used to compare meanings and words. */
export function normalizeVocabText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitVocabMeanings(meaning: string): string[] {
  return meaning
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function chunkWords(words: VocabWord[], size: number): VocabWord[][] {
  const chunks: VocabWord[][] = [];
  for (let index = 0; index < words.length; index += size) {
    chunks.push(words.slice(index, index + size));
  }
  return chunks;
}

export function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let state = seed || 1;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (state * 1664525 + 1013904223) % 4294967296;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Tailwind classes per category, kept here so client components can import them. */
export const VOCAB_CATEGORY_THEME: Record<
  VocabCategorySlug,
  { chip: string; soft: string; text: string; border: string; bar: string }
> = {
  verbs: {
    chip: "bg-brand-soft text-brand-shadow",
    soft: "bg-brand-soft",
    text: "text-brand-shadow",
    border: "border-brand/40",
    bar: "bg-brand",
  },
  nouns: {
    chip: "bg-sky-soft text-sky-shadow",
    soft: "bg-sky-soft",
    text: "text-sky-shadow",
    border: "border-sky/40",
    bar: "bg-sky",
  },
  adjectives: {
    chip: "bg-gold-soft text-gold-shadow",
    soft: "bg-gold-soft",
    text: "text-gold-shadow",
    border: "border-gold/40",
    bar: "bg-gold",
  },
  adverbs: {
    chip: "bg-coral-soft text-coral-shadow",
    soft: "bg-coral-soft",
    text: "text-coral-shadow",
    border: "border-coral/40",
    bar: "bg-coral",
  },
  essentials: {
    chip: "bg-toefl-soft text-toefl-shadow",
    soft: "bg-toefl-soft",
    text: "text-toefl-shadow",
    border: "border-toefl/40",
    bar: "bg-toefl",
  },
};

export interface VocabQuizOption {
  id: string;
  label: string;
}

/**
 * Builds four meaning options for a word. Distractors must not share the same
 * normalized meaning (e.g. "begin" and "start" both mean "memulai"), otherwise
 * a valid answer could be marked wrong.
 */
export function buildMeaningOptions(
  target: VocabWord,
  pool: VocabWord[],
  seed = 0,
): VocabQuizOption[] {
  const targetKey = normalizeVocabText(target.meaning);
  const used = new Set<string>([targetKey]);
  const candidates: VocabWord[] = [];

  const collect = (source: VocabWord[]) => {
    for (const word of source) {
      if (word.id === target.id) continue;
      const key = normalizeVocabText(word.meaning);
      if (!key || used.has(key)) continue;
      used.add(key);
      candidates.push(word);
    }
  };

  // Prefer distractors from the same category, then fall back to the full bank.
  collect(pool.filter((word) => word.category === target.category));
  collect(pool);

  const shuffled = shuffleWithSeed(candidates, target.no + seed);
  const options: VocabQuizOption[] = [
    { id: target.id, label: target.meaning },
    ...shuffled.slice(0, 3).map((word) => ({ id: word.id, label: word.meaning })),
  ];

  return shuffleWithSeed(options, target.no + seed + 7);
}
