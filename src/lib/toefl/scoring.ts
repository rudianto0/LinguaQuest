import type { ToeflSectionKey } from "./types";

/**
 * Official-style TOEFL ITP conversion anchors: [raw, scaled].
 * Anchors are expressed for the full section (S1 50, S2 40, S3 50).
 */
const ANCHORS: Record<ToeflSectionKey, Array<[number, number]>> = {
  listening: [
    [0, 31],
    [10, 35],
    [20, 45],
    [25, 48],
    [30, 51],
    [35, 54],
    [40, 57],
    [45, 62],
    [48, 66],
    [50, 68],
  ],
  structure: [
    [0, 31],
    [8, 31],
    [16, 40],
    [20, 44],
    [24, 48],
    [28, 52],
    [32, 56],
    [36, 61],
    [38, 65],
    [40, 68],
  ],
  reading: [
    [0, 31],
    [10, 31],
    [20, 40],
    [25, 44],
    [30, 48],
    [35, 52],
    [40, 55],
    [45, 60],
    [48, 65],
    [50, 67],
  ],
};

const FULL_TOTAL: Record<ToeflSectionKey, number> = {
  listening: 50,
  structure: 40,
  reading: 50,
};

function interpolate(anchors: Array<[number, number]>, raw: number): number {
  const clamped = Math.max(0, Math.min(FULL_TOTAL.listening, raw));
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const [rawA, scaledA] = anchors[i];
    const [rawB, scaledB] = anchors[i + 1];
    if (clamped >= rawA && clamped <= rawB) {
      if (rawB === rawA) return scaledB;
      const ratio = (clamped - rawA) / (rawB - rawA);
      return Math.round(scaledA + ratio * (scaledB - scaledA));
    }
  }
  return anchors[anchors.length - 1][1];
}

/**
 * Converts a raw score to the official 31-68 scaled range.
 * For mini tests, raw is projected onto the full section first.
 */
export function scaledScore(section: ToeflSectionKey, raw: number, total: number): number {
  const fullTotal = FULL_TOTAL[section];
  const projected = total === fullTotal ? raw : Math.round((raw / Math.max(1, total)) * fullTotal);
  const anchors = ANCHORS[section];
  // Clamp using the section's own maximum, not the listening maximum.
  const max = anchors[anchors.length - 1][0];
  const safe = Math.max(0, Math.min(max, projected));
  return interpolate(anchors, safe);
}

export interface ToeflScoreInput {
  section: ToeflSectionKey;
  raw: number;
  total: number;
}

export interface ToeflScoreResult {
  s1Raw: number;
  s2Raw: number;
  s3Raw: number;
  s1Scaled: number;
  s2Scaled: number;
  s3Scaled: number;
  totalScore: number;
}

export function computeToeflScore(
  inputs: Record<ToeflSectionKey, ToeflScoreInput>,
  fallback?: { s1Scaled?: number; s2Scaled?: number; s3Scaled?: number },
): ToeflScoreResult {
  const s1Scaled =
    inputs.listening.total > 0 ? scaledScore("listening", inputs.listening.raw, inputs.listening.total) : fallback?.s1Scaled ?? 31;
  const s2Scaled =
    inputs.structure.total > 0 ? scaledScore("structure", inputs.structure.raw, inputs.structure.total) : fallback?.s2Scaled ?? 31;
  const s3Scaled =
    inputs.reading.total > 0 ? scaledScore("reading", inputs.reading.raw, inputs.reading.total) : fallback?.s3Scaled ?? 31;
  const totalScore = Math.max(310, Math.min(677, Math.round(((s1Scaled + s2Scaled + s3Scaled) / 3) * 10)));
  return {
    s1Raw: inputs.listening.raw,
    s2Raw: inputs.structure.raw,
    s3Raw: inputs.reading.raw,
    s1Scaled,
    s2Scaled,
    s3Scaled,
    totalScore,
  };
}

export interface CefrRecommendation {
  range: string;
  cefr: string;
  title: string;
  recommendation: string;
}

export function toeflCefrRecommendation(totalScore: number): CefrRecommendation {
  if (totalScore <= 459) {
    return {
      range: "310 – 459",
      cefr: "A2",
      title: "Elementary",
      recommendation: "Fokus selesaikan Level A2 & B1, lalu latih Structure dasar secara rutin.",
    };
  }
  if (totalScore <= 542) {
    return {
      range: "460 – 542",
      cefr: "B1",
      title: "Intermediate",
      recommendation: "Fokus Level B2: reduced clauses, parallelism, dan academic reading.",
    };
  }
  if (totalScore <= 626) {
    return {
      range: "543 – 626",
      cefr: "B2",
      title: "Upper-Intermediate",
      recommendation: "Fokus Level C1: inversion, subjunctive, dan academic lectures.",
    };
  }
  return {
    range: "627 – 677",
    cefr: "C1+",
    title: "Advanced / Mastery",
    recommendation: "Pertahankan ketajaman di Level C2 dan rutin mengerjakan Full Simulation.",
  };
}

export function sectionScorePercent(raw: number, total: number): number {
  return total === 0 ? 0 : Math.round((raw / Math.max(1, total)) * 100);
}
