import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeSpeechText, speechAudioKey, type AudioManifest } from "../src/lib/speech/audio";
import type { VoiceRole } from "../src/lib/speech/voices";

/**
 * Generates static listening audio with Piper (open-source, runs offline, free)
 * and writes public/audio/manifest.json. The browser player falls back to the
 * built-in Web Speech API for any text that is not in the manifest.
 *
 * Usage:
 *   npm run audio:generate                 # generate missing files only
 *   npm run audio:generate -- --force      # regenerate everything
 *   npm run audio:generate -- --dry-run    # only count lines
 *   PIPER_VOICES_DIR=/path PIPER_BITRATE=40 npm run audio:generate
 */

interface AudioJob {
  key: string;
  text: string;
  role: VoiceRole;
}

interface ToeflFile {
  sections?: {
    listening?: {
      items?: Array<{
        dialogue?: Array<{ text?: string; genderHint?: string }>;
        prompt?: string;
      }>;
    };
  };
}

interface CurriculumFile {
  units?: Array<{
    lessons?: Array<{ exercises?: CurriculumExercise[] }>;
    exam?: { questionPool?: CurriculumExercise[] };
  }>;
}

interface CurriculumExercise {
  dialogue?: Array<{ speaker?: string; genderHint?: string; text?: string }>;
  audioText?: string;
  vocabCard?: { word?: string; exampleEn?: string };
}

interface VocabBankFile {
  words?: Array<{ word?: string }>;
}

const root = process.cwd();
const dataDir = join(root, "src", "data");
const outDir = join(root, "public", "audio");
const cacheDir = join(root, ".cache");
const voicesDir = process.env.PIPER_VOICES_DIR ?? join(cacheDir, "piper-voices");
const python = process.env.PYTHON ?? "python";
const bitrate = process.env.PIPER_BITRATE ?? "32";
const voiceMap: Record<VoiceRole, string> = {
  female: "en_US-amy-medium",
  male: "en_US-ryan-medium",
  narrator: "en_US-amy-medium",
};

const force = process.argv.includes("--force");
const skipDownload = process.argv.includes("--no-download");
const dryRun = process.argv.includes("--dry-run");

const jobs = new Map<string, AudioJob>();
const conflicts = new Set<string>();

function addSpeech(text: string | null | undefined, role: VoiceRole): void {
  if (!text) return;
  const normalized = normalizeSpeechText(text);
  if (!normalized) return;
  const key = speechAudioKey(normalized, role);
  const existing = jobs.get(key);
  if (existing) {
    if (existing.text !== normalized || existing.role !== role) conflicts.add(key);
    return;
  }
  jobs.set(key, { key, text: normalized, role });
}

function collectToefl(): void {
  const dir = join(dataDir, "toefl");
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    const pkg = JSON.parse(readFileSync(join(dir, file), "utf8")) as ToeflFile;
    for (const item of pkg.sections?.listening?.items ?? []) {
      for (const line of item.dialogue ?? []) {
        addSpeech(line.text, line.genderHint === "female" ? "female" : "male");
      }
      addSpeech(item.prompt, "narrator");
    }
  }
}

function collectCurriculum(): void {
  const dir = join(dataDir, "curriculum");
  if (!existsSync(dir)) return;
  const processExercise = (exercise: CurriculumExercise): void => {
    for (const line of exercise.dialogue ?? []) {
      const role: VoiceRole =
        line.speaker === "Narrator" ? "narrator" : line.genderHint === "female" ? "female" : "male";
      addSpeech(line.text, role);
    }
    addSpeech(exercise.audioText, "narrator");
    if (exercise.vocabCard) {
      addSpeech(exercise.vocabCard.word, "narrator");
      addSpeech(exercise.vocabCard.exampleEn, "narrator");
    }
  };
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    const level = JSON.parse(readFileSync(join(dir, file), "utf8")) as CurriculumFile;
    for (const unit of level.units ?? []) {
      for (const lesson of unit.lessons ?? []) {
        for (const exercise of lesson.exercises ?? []) processExercise(exercise);
      }
      for (const exercise of unit.exam?.questionPool ?? []) processExercise(exercise);
    }
  }
}

function collectVocabBank(): void {
  const file = join(dataDir, "vocab", "bank-1000.json");
  if (!existsSync(file)) return;
  const bank = JSON.parse(readFileSync(file, "utf8")) as VocabBankFile;
  for (const word of bank.words ?? []) addSpeech(word.word, "narrator");
}

function ensureVoices(): void {
  const needed = [...new Set(Object.values(voiceMap))];
  const missing = needed.filter(
    (voice) =>
      !existsSync(join(voicesDir, `${voice}.onnx`)) ||
      !existsSync(join(voicesDir, `${voice}.onnx.json`)),
  );
  if (missing.length === 0) return;
  if (skipDownload) {
    console.error(`[audio] Missing Piper voices in ${voicesDir}: ${missing.join(", ")}`);
    process.exit(1);
  }
  mkdirSync(voicesDir, { recursive: true });
  console.log(`[audio] Downloading Piper voices (free, open-source): ${missing.join(", ")}`);
  const result = spawnSync(
    python,
    ["-m", "piper.download_voices", "--download-dir", voicesDir, ...missing],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    console.error(
      "[audio] Could not download voices. Install the free tools first:\n" +
        "  pip install piper-tts lameenc\n" +
        "Then rerun: npm run audio:generate",
    );
    process.exit(result.status ?? 1);
  }
}

function main(): void {
  collectToefl();
  collectCurriculum();
  collectVocabBank();

  if (conflicts.size > 0) {
    console.error(`[audio] ${conflicts.size} key hash collision(s) detected; aborting`);
    process.exit(1);
  }

  mkdirSync(outDir, { recursive: true });
  mkdirSync(cacheDir, { recursive: true });

  const allJobs = [...jobs.values()];
  const pending = allJobs.filter(
    (job) => force || !existsSync(join(outDir, `${job.key}.mp3`)),
  );

  console.log(
    `[audio] ${allJobs.length} unique lines · ${allJobs.length - pending.length} already generated · ${pending.length} to synthesize`,
  );
  if (dryRun) return;

  ensureVoices();

  if (pending.length > 0) {
    const jobsFile = join(cacheDir, "audio-jobs.json");
    writeFileSync(jobsFile, JSON.stringify(pending), "utf8");
    const result = spawnSync(
      python,
      [
        join(root, "scripts", "piper_worker.py"),
        "--jobs",
        jobsFile,
        "--out",
        outDir,
        "--voices",
        voicesDir,
        "--voice-map",
        JSON.stringify(voiceMap),
        "--bitrate",
        bitrate,
      ],
      { stdio: "inherit" },
    );
    if (result.status !== 0) {
      console.error(
        "[audio] Synthesis failed. Install the free tools with: pip install piper-tts lameenc",
      );
      process.exit(result.status ?? 1);
    }
  }

  const files: Record<string, string> = {};
  let totalBytes = 0;
  for (const job of allJobs) {
    const filename = `${job.key}.mp3`;
    const target = join(outDir, filename);
    if (existsSync(target)) {
      files[job.key] = filename;
      totalBytes += statSync(target).size;
    }
  }

  const manifest: AudioManifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    voices: voiceMap,
    files,
  };
  writeFileSync(join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  const missing = allJobs.length - Object.keys(files).length;
  console.log(
    `[audio] manifest written: ${Object.keys(files).length}/${allJobs.length} lines · ${(totalBytes / (1024 * 1024)).toFixed(1)} MB` +
      (missing > 0 ? ` · ${missing} missing` : ""),
  );
}

main();
