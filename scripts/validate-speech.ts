import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  classifyVoiceGender,
  listEnglishVoiceOptions,
  pickVoiceForRole,
  rankEnglishVoices,
  voiceScore,
  type VoiceLike,
} from "../src/lib/speech/voices";
import { audioFileUrl, speechAudioKey } from "../src/lib/speech/audio";

function fail(message: string): never {
  throw new Error(`[speech] ${message}`);
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) fail(message);
}

// --- Gender classification (the old code assumed list order, swapping genders) ---
assert(classifyVoiceGender("Microsoft Zira - English (United States)") === "female", "Zira is female");
assert(classifyVoiceGender("Microsoft David - English (United States)") === "male", "David is male");
assert(classifyVoiceGender("Microsoft Aria Online (Natural) - English (United States)") === "female", "Aria is female");
assert(classifyVoiceGender("Microsoft Guy Online (Natural) - English (United States)") === "male", "Guy is male");
assert(classifyVoiceGender("Google UK English Female") === "female", "Google UK female is female");
assert(classifyVoiceGender("Google UK English Male") === "male", "Google UK male is male");
assert(classifyVoiceGender("Google US English") === "female", "Google US English is treated as female");
assert(classifyVoiceGender("Samantha") === "female", "Samantha is female");
assert(classifyVoiceGender("Alex") === "male", "Alex is male");
assert(classifyVoiceGender("Daniel") === "male", "Daniel is male");
assert(classifyVoiceGender("eSpeak English") === "unknown", "eSpeak has no gender hint");

const windowsVoices: VoiceLike[] = [
  { name: "Microsoft David - English (United States)", lang: "en-US", voiceURI: "david", localService: true, default: true },
  { name: "Microsoft Zira - English (United States)", lang: "en-US", voiceURI: "zira", localService: true },
];

// Even when the male voice is listed first, roles must not swap.
const femalePick = pickVoiceForRole(windowsVoices, "female", "en-US");
assert(femalePick.voice?.name.includes("Zira") === true, "female role picks Zira even when David is index 0");
assert(femalePick.pitch === 1, "real female voice needs no pitch shift");
const malePick = pickVoiceForRole(windowsVoices, "male", "en-US");
assert(malePick.voice?.name.includes("David") === true, "male role picks David even when Zira is index 1");
assert(malePick.pitch === 1, "real male voice needs no pitch shift");

// Reversed order must produce the same role -> voice mapping.
const reversed = [...windowsVoices].reverse();
assert(
  pickVoiceForRole(reversed, "female", "en-US").voice?.name.includes("Zira") === true,
  "female role ignores voice list order",
);
assert(
  pickVoiceForRole(reversed, "male", "en-US").voice?.name.includes("David") === true,
  "male role ignores voice list order",
);

// --- Natural voice ranking ---
const mixedVoices: VoiceLike[] = [
  { name: "eSpeak English", lang: "en-US", voiceURI: "espeak", localService: true },
  { name: "Microsoft David - English (United States)", lang: "en-US", voiceURI: "david", localService: true },
  { name: "Google US English", lang: "en-US", voiceURI: "google-us", localService: false },
  { name: "Microsoft Aria Online (Natural) - English (United States)", lang: "en-US", voiceURI: "aria", localService: false },
];
const ranked = rankEnglishVoices(mixedVoices, "en-US");
assert(ranked[0]?.name.includes("Aria Online") === true, "natural online voice ranks first");
assert(ranked[1]?.name.includes("Google US English") === true, "Google voice ranks above legacy local voices");
assert(ranked[ranked.length - 1]?.name.includes("eSpeak") === true, "eSpeak ranks last");
assert(
  voiceScore(mixedVoices[3], "en-US") > voiceScore(mixedVoices[1], "en-US"),
  "natural voice scores above legacy local voice",
);
assert(
  pickVoiceForRole(mixedVoices, "female", "en-US").voice?.name.includes("Aria Online") === true,
  "female role prefers natural female voice",
);

// --- Preferred voice selection ---
const preferredNarrator = pickVoiceForRole(mixedVoices, "narrator", "en-US", "google-us");
assert(preferredNarrator.voice?.voiceURI === "google-us", "narrator uses the user's preferred voice");
const preferredFemale = pickVoiceForRole(mixedVoices, "female", "en-US", "google-us");
assert(preferredFemale.voice?.voiceURI === "google-us", "female role uses preferred voice when gender matches");
const preferredMale = pickVoiceForRole(mixedVoices, "male", "en-US", "google-us");
assert(
  preferredMale.voice?.name.includes("David") === true,
  "male role still picks a real male voice when preferred voice is female",
);

// --- Accent preference ---
const accentVoices: VoiceLike[] = [
  { name: "Microsoft Ryan Online (Natural) - English (United Kingdom)", lang: "en-GB", voiceURI: "ryan-gb", localService: false },
  { name: "Microsoft Guy Online (Natural) - English (United States)", lang: "en-US", voiceURI: "guy-us", localService: false },
];
assert(
  pickVoiceForRole(accentVoices, "male", "en-GB").voice?.voiceURI === "ryan-gb",
  "matching accent wins when quality is equal",
);

// --- Single-voice fallback still differentiates speakers with a mild pitch ---
const singleVoice: VoiceLike[] = [
  { name: "English (United States)", lang: "en-US", voiceURI: "generic", localService: true },
];
const singleFemale = pickVoiceForRole(singleVoice, "female", "en-US");
const singleMale = pickVoiceForRole(singleVoice, "male", "en-US");
assert(singleFemale.voice?.voiceURI === "generic" && singleMale.voice?.voiceURI === "generic", "fallback uses the only voice");
assert(singleFemale.pitch > 1 && singleMale.pitch < 1, "fallback applies opposite mild pitch shifts");
assert(singleFemale.pitch <= 1.15 && singleMale.pitch >= 0.85, "fallback pitch shifts stay mild");

// --- Shared audio keys for pre-generated natural audio ---
assert(
  speechAudioKey("  Hello   world ") === speechAudioKey("Hello world"),
  "audio keys are stable across whitespace differences",
);
assert(
  speechAudioKey("Hello", "female") !== speechAudioKey("Hello", "male"),
  "audio keys include the speaker role so genders never collide",
);
assert(speechAudioKey("Hello", "narrator").length < 40, "audio keys are filesystem friendly");
assert(audioFileUrl("abc.mp3") === "/audio/abc.mp3", "audio file URLs resolve under /audio");
assert(audioFileUrl("/audio/abc.mp3") === "/audio/abc.mp3", "absolute audio URLs stay unchanged");

// --- Voice options for the profile picker ---
const options = listEnglishVoiceOptions(
  [
    ...mixedVoices,
    { name: "Thomas (Français)", lang: "fr-FR", voiceURI: "thomas-fr" },
  ],
  "en-US",
);
assert(options.every((option) => option.lang.startsWith("en")), "picker only lists English voices");
assert(options[0] ? classifyVoiceGender(options[0].name) === "female" : false, "top picker option is the natural female voice");

assert(rankEnglishVoices([], "en-US").length === 0, "empty voice list is handled");
assert(pickVoiceForRole([], "female", "en-US").voice === undefined, "no voices returns undefined voice");

// --- Generated natural audio manifest (present when `npm run audio:generate` has run) ---
const audioDir = join(process.cwd(), "public", "audio");
const manifestPath = join(audioDir, "manifest.json");
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { files?: Record<string, string> };
  const files = manifest.files ?? {};
  const total = Object.keys(files).length;
  assert(total > 0, "audio manifest lists generated files");

  const toefl = JSON.parse(readFileSync(join(process.cwd(), "src", "data", "toefl", "mini-1.json"), "utf8")) as {
    sections: { listening: { items: Array<{ dialogue: Array<{ text: string; genderHint: string }>; prompt: string }> } };
  };
  const sampleItem = toefl.sections.listening.items[0] as (typeof toefl.sections.listening.items)[number];
  for (const line of sampleItem.dialogue) {
    const role = line.genderHint === "female" ? "female" : "male";
    assert(
      Boolean(files[speechAudioKey(line.text, role)]),
      `manifest covers the TOEFL ${role} line "${line.text.slice(0, 24)}..."`,
    );
  }
  assert(Boolean(files[speechAudioKey(sampleItem.prompt, "narrator")]), "manifest covers the TOEFL narrator prompt");

  const bank = JSON.parse(readFileSync(join(process.cwd(), "src", "data", "vocab", "bank-1000.json"), "utf8")) as {
    words: Array<{ word: string }>;
  };
  assert(
    Boolean(files[speechAudioKey(bank.words[0]?.word ?? "", "narrator")]),
    "manifest covers vocabulary words",
  );

  let missing = 0;
  let empty = 0;
  for (const file of Object.values(files)) {
    const target = join(audioDir, file);
    if (!existsSync(target)) missing += 1;
    else if (statSync(target).size === 0) empty += 1;
  }
  assert(missing === 0, `manifest references ${missing} missing audio file(s)`);
  assert(empty === 0, `manifest references ${empty} empty audio file(s)`);
  console.log(`✓ generated audio manifest valid: ${total} files in public/audio`);
} else {
  console.log("• public/audio/manifest.json not found; Web Speech fallback will be used");
}

console.log("✓ speech voice gender, ranking, preference, accent, and fallback checks passed");
