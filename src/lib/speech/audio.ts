import type { VoiceRole } from "./voices";

export function normalizeSpeechText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Deterministic audio file key shared by the build-time generator
 * (scripts/generate-audio.ts) and the browser player. Uses two 32-bit FNV-1a
 * style hashes so it works without BigInt or Node APIs.
 */
export function speechAudioKey(text: string, role: VoiceRole = "narrator"): string {
  const input = `${role}|${normalizeSpeechText(text)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (h2 + code) >>> 0;
    h2 = Math.imul(h2 ^ (h2 >>> 13), 0x5bd1e995) >>> 0;
  }
  return `${role}-${h1.toString(36)}${h2.toString(36)}`;
}

export interface AudioManifest {
  version: number;
  generatedAt?: string;
  voices?: Record<string, string>;
  files: Record<string, string>;
}

export function audioFileUrl(file: string): string {
  return file.startsWith("/") ? file : `/audio/${file}`;
}
