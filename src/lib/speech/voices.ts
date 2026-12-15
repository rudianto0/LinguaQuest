export type VoiceRole = "male" | "female" | "narrator";
export type VoiceGender = "male" | "female" | "unknown";

export interface VoiceLike {
  name: string;
  lang: string;
  voiceURI?: string;
  localService?: boolean;
  default?: boolean;
}

export interface VoicePick<T extends VoiceLike = VoiceLike> {
  voice: T | undefined;
  /** Pitch deviation is only used when no voice of the requested gender exists. */
  pitch: number;
}

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
  gender: VoiceGender;
  score: number;
}

export const VOICE_PREFERENCE_KEY = "lq_tts_voice_uri";
export const VOICE_PREFERENCE_EVENT = "lq:voice-preference";

const FEMALE_HINTS = [
  "female",
  "woman",
  "girl",
  "zira",
  "aria",
  "jenny",
  "michelle",
  "ana",
  "emma",
  "ava",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "susan",
  "allison",
  "serena",
  "kate",
  "sara",
  "sarah",
  "nancy",
  "libby",
  "sonia",
  "hazel",
  "catherine",
  "elizabeth",
  "monica",
  "paulina",
  "joanna",
  "kendra",
  "kimberly",
  "salli",
  "ivy",
  "ruth",
  "danielle",
  "megan",
  "olivia",
  "nova",
  "luna",
  "stella",
  "clara",
  "maya",
  "jessica",
  "ashley",
  "cora",
  "sierra",
  "shelley",
  "sandy",
  "linda",
  "heather",
  "nora",
  "lily",
  "amber",
  "veena",
  "neerja",
  "ananya",
  "kajal",
  "heera",
  "swara",
  "priya",
  "ria",
  "tina",
  "amelie",
  "charlotte",
  "lea",
  "denise",
  "elsa",
  "sabina",
  "katja",
  "marie",
  "anna",
  "petra",
  "marlene",
  "vicki",
];

const MALE_HINTS = [
  "male",
  "boy",
  "man",
  "david",
  "guy",
  "ryan",
  "george",
  "mark",
  "alex",
  "daniel",
  "fred",
  "thomas",
  "oliver",
  "james",
  "william",
  "liam",
  "brian",
  "matthew",
  "joey",
  "justin",
  "eric",
  "roger",
  "steffan",
  "christopher",
  "aaron",
  "arthur",
  "gordon",
  "andrew",
  "russell",
  "nathan",
  "lee",
  "jamie",
  "rishi",
  "prabhat",
  "hemant",
  "ravi",
  "kunal",
  "amit",
  "arjun",
  "karan",
  "adam",
  "tom",
  "ben",
  "yannick",
  "conrad",
  "jan",
  "jonas",
  "peter",
];

const LOW_QUALITY_HINTS = ["espeak", "e-speak", "festival", "pico", "compact", "robot"];

/**
 * Infers a voice's gender from its display name. Voice ordering from
 * speechSynthesis.getVoices() is arbitrary per OS/browser, so names are the
 * only reliable signal (e.g. "Microsoft Zira" is female, "Microsoft David" is male).
 */
export function classifyVoiceGender(name: string): VoiceGender {
  const lower = name.toLowerCase();
  if (!lower.trim()) return "unknown";
  const tokens = new Set(lower.split(/[^a-z0-9]+/).filter(Boolean));

  for (const hint of FEMALE_HINTS) {
    if (tokens.has(hint)) return "female";
  }
  if (lower.includes("google us english") || lower.includes("google au english")) return "female";

  for (const hint of MALE_HINTS) {
    if (tokens.has(hint)) return "male";
  }
  return "unknown";
}

export function normalizeLang(lang: string | undefined | null): string {
  return (lang ?? "").toLowerCase().replace("_", "-");
}

export function isEnglishVoice(voice: { lang?: string }): boolean {
  return normalizeLang(voice.lang).startsWith("en");
}

/** Higher score = more natural / preferred voice for this accent. */
export function voiceScore(voice: VoiceLike, preferredAccent: string): number {
  const name = voice.name.toLowerCase();
  const lang = normalizeLang(voice.lang);
  const accent = normalizeLang(preferredAccent);
  let score = 0;

  if (lang === accent) score += 40;
  else if (lang.startsWith(accent.slice(0, 2))) score += 15;

  if (name.includes("natural") || name.includes("neural")) score += 120;
  if (name.includes("online")) score += 50;
  if (name.includes("google")) score += 55;
  if (name.includes("premium") || name.includes("enhanced")) score += 45;
  if (LOW_QUALITY_HINTS.some((hint) => name.includes(hint))) score -= 150;
  if (name.includes("microsoft") && !name.includes("natural") && !name.includes("online")) score -= 15;
  if (voice.default) score += 2;
  if (voice.localService) score += 4;
  return score;
}

export function rankEnglishVoices<T extends VoiceLike>(voices: T[], preferredAccent: string): T[] {
  return voices
    .filter((voice) => isEnglishVoice(voice))
    .map((voice, index) => ({ voice, index, score: voiceScore(voice, preferredAccent) }))
    .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name) || a.index - b.index)
    .map((entry) => entry.voice);
}

export function listEnglishVoiceOptions<T extends VoiceLike>(
  voices: T[],
  preferredAccent: string,
): VoiceOption[] {
  return voices
    .filter((voice) => isEnglishVoice(voice))
    .map((voice) => ({
      uri: voice.voiceURI || voice.name,
      name: voice.name,
      lang: normalizeLang(voice.lang),
      gender: classifyVoiceGender(voice.name),
      score: voiceScore(voice, preferredAccent),
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

/**
 * Picks the best voice for a dialogue role:
 * - real distinct male/female voices when available (never swapped by list order)
 * - the user's chosen voice for narrators and for its own gender
 * - a mild pitch shift only when the device has no voice of the requested gender
 */
export function pickVoiceForRole<T extends VoiceLike>(
  voices: T[],
  role: VoiceRole,
  preferredAccent: string,
  preferredVoiceURI?: string | null,
): VoicePick<T> {
  const ranked = rankEnglishVoices(voices, preferredAccent);
  if (ranked.length === 0) return { voice: undefined, pitch: 1 };

  const preferred = preferredVoiceURI
    ? voices.find(
        (voice) =>
          (voice.voiceURI || voice.name) === preferredVoiceURI || voice.name === preferredVoiceURI,
      )
    : undefined;

  if (role === "narrator") {
    return { voice: preferred ?? ranked[0], pitch: 1 };
  }

  if (preferred && classifyVoiceGender(preferred.name) === role) {
    return { voice: preferred, pitch: 1 };
  }

  const sameGender = ranked.find((voice) => classifyVoiceGender(voice.name) === role);
  if (sameGender) return { voice: sameGender, pitch: 1 };

  const base = preferred ?? ranked[0];
  return { voice: base, pitch: role === "male" ? 0.88 : 1.12 };
}

export function readPreferredVoiceURI(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(VOICE_PREFERENCE_KEY);
  } catch {
    return null;
  }
}

export function writePreferredVoiceURI(uri: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (uri) window.localStorage.setItem(VOICE_PREFERENCE_KEY, uri);
    else window.localStorage.removeItem(VOICE_PREFERENCE_KEY);
  } catch {
    // Storage can be unavailable in private mode; the default voice is still used.
  }
  window.dispatchEvent(new CustomEvent(VOICE_PREFERENCE_EVENT, { detail: uri }));
}
