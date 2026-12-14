import type {
  DialogueLine,
  ExerciseItem,
  LessonData,
  LevelCurriculum,
  UnitData,
  VocabItem,
} from "../../src/lib/curriculum/types";
import type { GrammarSeed, LevelSeed, QuestionSeed, UnitSeed, VocabSeed } from "./types";

/** Deterministic PRNG so repeated builds produce identical JSON. */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const random = mulberry32(hashString(seed));
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

function optionSet(correct: string, candidates: string[], seed: string, count = 4): string[] {
  const pool = unique(candidates.filter((candidate) => candidate && candidate !== correct));
  const picked = seededShuffle(pool, seed).slice(0, Math.max(0, count - 1));
  return seededShuffle([correct, ...picked], `${seed}-shuffle`);
}

function buildVocabCard(unitId: string, index: number, vocab: VocabSeed): VocabItem {
  return {
    id: `v-${unitId}-${index + 1}`,
    word: vocab.word,
    ipa: vocab.ipa,
    indoGuide: vocab.indoGuide,
    meaningId: vocab.meaningId,
    partOfSpeech: vocab.partOfSpeech,
    exampleEn: vocab.exampleEn,
    exampleId: vocab.exampleId,
    audioUrl: null,
  };
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function tokensOf(sentence: string): string[] {
  return sentence.replace(/[.!?]+$/g, "").trim().split(/\s+/);
}

function meaningPrompt(level: string, word: string, indonesian: boolean): string {
  if (indonesian) return `Apa arti kata "${word}" dalam Bahasa Indonesia?`;
  return `What is the meaning of "${word}"?`;
}

function examplePrompt(level: string, indonesian: boolean): string {
  if (indonesian) return "Dengarkan kalimat berikut, lalu pilih arti yang paling tepat.";
  return "Listen to the sentence and choose the closest meaning.";
}

function builderPrompt(sentence: string, indonesian: boolean): string {
  if (indonesian) return `Susun kata-kata berikut menjadi kalimat yang benar: "${sentence}"`;
  return `Build the English sentence that means: "${sentence}"`;
}

function fillFromExample(
  unitId: string,
  vocab: VocabItem,
  otherWords: string[],
  index: number,
  indonesian: boolean,
): ExerciseItem | null {
  const pattern = new RegExp(vocab.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (!pattern.test(vocab.exampleEn)) return null;
  const blanked = vocab.exampleEn.replace(pattern, "___");
  return {
    id: `${unitId}-l4-ex${index}`,
    type: "fill_in_blank",
    prompt: indonesian
      ? `Lengkapi kalimat berikut: ${blanked}`
      : `Complete the sentence: ${blanked}`,
    options: optionSet(vocab.word, otherWords, `${unitId}-fill-${index}`),
    correctAnswer: vocab.word,
    explanation: indonesian
      ? `"${vocab.word}" berarti ${vocab.meaningId}. ${vocab.exampleId}`
      : `"${vocab.word}" means ${vocab.meaningId}. ${vocab.exampleEn}`,
    skillTag: "vocab",
  };
}

function grammarToExercise(
  unitId: string,
  lesson: number,
  index: number,
  seed: GrammarSeed,
  idSuffix: string,
): ExerciseItem {
  return {
    id: `${unitId}-l${lesson}-${idSuffix}`,
    type: seed.type,
    prompt: seed.prompt,
    options: seededShuffle(seed.options, `${unitId}-${idSuffix}`),
    correctAnswer: seed.correctAnswer,
    explanation: seed.explanation,
    skillTag: "grammar",
  };
}

function dialogueExercises(
  unit: UnitSeed,
  lesson: number,
  indexStart: number,
  questionIndices: number[],
): ExerciseItem[] {
  const dialogue = unit.dialogue.lines as DialogueLine[];
  return questionIndices.map((questionIndex, offset) => {
    const question = unit.dialogue.questions[questionIndex] as QuestionSeed;
    return {
      id: `${unit.id}-l${lesson}-ex${indexStart + offset}`,
      type: "listening_dialogue",
      prompt: question.prompt,
      dialogue,
      options: seededShuffle(question.options, `${unit.id}-dlg-${questionIndex}`),
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      skillTag: "listening",
    } satisfies ExerciseItem;
  });
}

function readingExercises(
  unit: UnitSeed,
  lesson: number,
  indexStart: number,
  questionIndices: number[],
): ExerciseItem[] {
  return questionIndices.map((questionIndex, offset) => {
    const question = unit.reading.questions[questionIndex] as QuestionSeed;
    return {
      id: `${unit.id}-l${lesson}-ex${indexStart + offset}`,
      type: "reading_passage",
      prompt: question.prompt,
      passageTitle: unit.reading.title,
      passage: unit.reading.text,
      options: seededShuffle(question.options, `${unit.id}-rd-${questionIndex}`),
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      skillTag: "reading",
    } satisfies ExerciseItem;
  });
}

export function buildUnit(seed: UnitSeed, indonesian: boolean): UnitData {
  const cards = seed.vocab.map((vocab, index) => buildVocabCard(seed.id, index, vocab));
  const meanings = cards.map((card) => card.meaningId);
  const words = cards.map((card) => card.word);
  const exampleIds = cards.map((card) => card.exampleId);
  const examples = cards.map((card) => card.exampleEn);
  const manyChoices = seed.grammar.filter((item) => item.type === "multiple_choice");
  const fills = seed.grammar.filter((item) => item.type === "fill_in_blank");

  const vocabIntro = (card: VocabItem, index: number): ExerciseItem => ({
    id: `${seed.id}-l1-ex${index + 1}`,
    type: "vocab_intro",
    prompt: indonesian
      ? "Pelajari kata baru ini dan dengarkan pelafalannya"
      : "Study this word and listen to its pronunciation",
    vocabCard: card,
    correctAnswer: "acknowledged",
    explanation: indonesian
      ? `"${card.word}" berarti ${card.meaningId}. Perhatikan panduan baca: ${card.indoGuide}.`
      : `"${card.word}" means ${card.meaningId}. Focus on the IPA transcript ${card.ipa}.`,
    skillTag: "vocab",
  });

  const audioWord: ExerciseItem = {
    id: `${seed.id}-l1-ex4`,
    type: "audio_match",
    prompt: indonesian ? "Dengarkan audio lalu pilih arti yang tepat." : "Listen and choose the correct meaning.",
    audioText: cards[0].word,
    audioUrl: null,
    options: optionSet(meanings[0], meanings.slice(1), `${seed.id}-audio-1`),
    correctAnswer: meanings[0],
    explanation: indonesian
      ? `"${cards[0].word}" berarti ${meanings[0]}.`
      : `"${cards[0].word}" means ${meanings[0]}.`,
    skillTag: "listening",
  };

  const audioSentence: ExerciseItem = {
    id: `${seed.id}-l1-ex5`,
    type: "audio_match",
    prompt: examplePrompt(seed.id, indonesian),
    audioText: examples[1],
    audioUrl: null,
    options: optionSet(exampleIds[1], exampleIds, `${seed.id}-audio-2`),
    correctAnswer: exampleIds[1],
    explanation: indonesian
      ? `Kalimat "${examples[1]}" berarti: ${exampleIds[1]}.`
      : `"${examples[1]}" means: ${exampleIds[1]}.`,
    skillTag: "listening",
  };

  const grammarMc = (index: number, lesson: number, idSuffix: string): ExerciseItem => {
    const item = manyChoices[index] ?? manyChoices[0];
    return grammarToExercise(seed.id, lesson, index, item, idSuffix);
  };
  const grammarFill = (index: number, lesson: number, idSuffix: string): ExerciseItem => {
    const item = fills[index] ?? fills[0];
    return grammarToExercise(seed.id, lesson, index, item, idSuffix);
  };

  const lesson1: LessonData = {
    id: `${seed.id}-l1`,
    title: `${seed.title} — Kosakata Inti`,
    subtitle: "Kata kunci unit ini, pelafalan IPA, dan cara baca Indonesia.",
    focus: "vocab",
    estimatedMinutes: 5,
    xpReward: 20,
    exercises: [vocabIntro(cards[0], 0), vocabIntro(cards[1], 1), vocabIntro(cards[2], 2), audioWord, audioSentence, grammarMc(0, 1, "ex6"), grammarMc(1, 1, "ex7")],
  };

  const builder = (card: VocabItem, index: number, lesson: number): ExerciseItem => {
    const correct = tokensOf(card.exampleEn);
    const correctSentence = correct.join(" ");
    const distractors = seededShuffle(
      unique(examples.flatMap((example) => tokensOf(example)).filter((token) => !correct.map(normalize).includes(normalize(token)))),
      `${seed.id}-builder-${index}`,
    ).slice(0, 3);
    return {
      id: `${seed.id}-l${lesson}-ex${index}`,
      type: "sentence_builder",
      prompt: builderPrompt(card.exampleId, indonesian),
      audioText: correctSentence,
      wordBank: seededShuffle([...correct, ...distractors], `${seed.id}-bank-${index}`),
      correctAnswer: correct,
      explanation: indonesian
        ? `Susunan yang benar: "${correctSentence}". ${card.exampleId}`
        : `Correct order: "${correctSentence}".`,
      skillTag: "grammar",
    };
  };

  const lesson2: LessonData = {
    id: `${seed.id}-l2`,
    title: `${seed.title} — Listening & Struktur`,
    subtitle: "Latih pendengaran dan susun kalimat dari kosakata unit.",
    focus: "listening",
    estimatedMinutes: 6,
    xpReward: 20,
    exercises: [
      { ...vocabIntro(cards[3], 0), id: `${seed.id}-l2-ex1` },
      { ...vocabIntro(cards[4], 1), id: `${seed.id}-l2-ex2` },
      {
        ...audioWord,
        id: `${seed.id}-l2-ex3`,
        audioText: cards[3].word,
        options: optionSet(meanings[3], meanings, `${seed.id}-audio-3`),
        correctAnswer: meanings[3],
        explanation: indonesian ? `"${cards[3].word}" berarti ${meanings[3]}.` : `"${cards[3].word}" means ${meanings[3]}.`,
      },
      {
        ...audioSentence,
        id: `${seed.id}-l2-ex4`,
        audioText: examples[4],
        options: optionSet(exampleIds[4], exampleIds, `${seed.id}-audio-4`),
        correctAnswer: exampleIds[4],
        explanation: indonesian ? `Kalimat "${examples[4]}" berarti: ${exampleIds[4]}.` : `"${examples[4]}" means: ${exampleIds[4]}.`,
      },
      builder(cards[2], 5, 2),
      builder(cards[3], 6, 2),
      ...dialogueExercises(seed, 2, 7, [0]),
    ],
  };

  const lesson3: LessonData = {
    id: `${seed.id}-l3`,
    title: `${seed.title} — Reading & Penggunaan`,
    subtitle: "Baca teks pendek, lengkapi grammar, dan susun kalimat.",
    focus: "reading",
    estimatedMinutes: 6,
    xpReward: 20,
    exercises: [
      grammarFill(0, 3, "ex1"),
      grammarFill(1, 3, "ex2"),
      builder(cards[4], 3, 3),
      builder(cards[5], 4, 3),
      ...readingExercises(seed, 3, 5, [0, 1]),
    ],
  };

  const extraVocabMc: ExerciseItem = {
    id: `${seed.id}-l4-ex1`,
    type: "multiple_choice",
    prompt: meaningPrompt(seed.id, cards[5].word, indonesian),
    options: optionSet(meanings[5], meanings, `${seed.id}-vocab-mc`),
    correctAnswer: meanings[5],
    explanation: indonesian
      ? `"${cards[5].word}" berarti ${meanings[5]}. Contoh: ${cards[5].exampleEn}`
      : `"${cards[5].word}" means ${meanings[5]}. Example: ${cards[5].exampleEn}`,
    skillTag: "vocab",
  };
  const derivedFill = fillFromExample(seed.id, cards[4], words, 3, indonesian);
  const dialogueL4 = dialogueExercises(seed, 4, 7, [1]);
  const readingL4 = readingExercises(seed, 4, 8, [2]);
  const lesson4Exercises: ExerciseItem[] = [
    extraVocabMc,
    {
      ...audioSentence,
      id: `${seed.id}-l4-ex2`,
      audioText: examples[0],
      options: optionSet(exampleIds[0], exampleIds, `${seed.id}-audio-5`),
      correctAnswer: exampleIds[0],
      explanation: indonesian ? `Kalimat "${examples[0]}" berarti: ${exampleIds[0]}.` : `"${examples[0]}" means: ${exampleIds[0]}.`,
    },
    derivedFill ?? grammarFill(2, 4, "ex3"),
    builder(cards[1], 4, 4),
    grammarMc(2, 4, "ex5"),
    grammarFill(2, 4, "ex6"),
    ...dialogueL4,
    ...readingL4,
  ].slice(0, 8) as ExerciseItem[];

  const lesson4: LessonData = {
    id: `${seed.id}-l4`,
    title: `${seed.title} — Latihan Campuran`,
    subtitle: "Persiapan Unit Mastery Exam dengan soal campuran.",
    focus: "mixed",
    estimatedMinutes: 7,
    xpReward: 20,
    exercises: lesson4Exercises,
  };

  const lessons = [lesson1, lesson2, lesson3, lesson4];
  const examPool = lessons
    .flatMap((lesson) => lesson.exercises)
    .filter((exercise) => exercise.type !== "vocab_intro");

  return {
    id: seed.id,
    order: 0,
    title: seed.title,
    description: seed.description,
    themeColor: seed.themeColor,
    grammarFocus: seed.grammarFocus,
    isLevelCapstone: seed.isCapstone ?? false,
    lessons,
    exam: {
      passingScore: 80,
      questionsPerAttempt: 10,
      questionPool: examPool,
    },
  };
}

export function buildLevel(seed: LevelSeed): LevelCurriculum {
  const indonesian = seed.level === "A1" || seed.level === "A2";
  const units = seed.units.map((unit, index) => {
    const built = buildUnit(unit, indonesian);
    return { ...built, order: index + 1 };
  });
  return {
    level: seed.level,
    title: seed.title,
    cefrSummary: seed.cefrSummary,
    units,
  };
}
