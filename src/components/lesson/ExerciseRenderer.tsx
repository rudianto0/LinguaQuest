"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, Headphones, Pause, Play, Sparkles, Volume2 } from "lucide-react";
import type { PublicExercise } from "@/lib/curriculum/types";
import { useSpeechEngine, type SpeechSegment } from "@/hooks/useSpeechEngine";
import { AudioButton } from "./AudioButton";
import { cn } from "@/lib/cn";
import type { AnswerValue } from "@/lib/grading";

function Letter({ index, active }: { index: number; active: boolean }) {
  return (
    <span
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black transition",
        active ? "bg-sky text-white" : "bg-slate-100 text-muted",
      )}
    >
      {String.fromCharCode(65 + index)}
    </span>
  );
}

function ChoiceList({
  options,
  value,
  onChange,
  disabled,
  revealed,
  correctAnswer,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  revealed?: boolean;
  correctAnswer?: string | string[];
}) {
  const expected = typeof correctAnswer === "string" ? correctAnswer : undefined;
  return (
    <div className="space-y-2.5">
      {options.map((option, index) => {
        const selected = value === option;
        const isCorrect = revealed && expected === option;
        const isWrong = revealed && selected && expected !== option;
        return (
          <button
            key={`${option}-${index}`}
            type="button"
            disabled={disabled || revealed}
            onClick={() => onChange(option)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3.5 text-left text-sm font-bold leading-snug transition sm:text-base",
              selected && !revealed && "border-sky bg-sky-soft",
              !selected && !revealed && "border-slate-200 hover:border-sky/60 hover:bg-sky-soft/40",
              isCorrect && "border-brand bg-brand-soft",
              isWrong && "border-coral bg-coral-soft",
              revealed && !isCorrect && !isWrong && "border-slate-200 opacity-60",
            )}
          >
            <Letter index={index} active={selected || Boolean(isCorrect)} />
            <span className="flex-1">{option}</span>
            {isCorrect ? <Check className="h-5 w-5 text-brand-shadow" /> : null}
          </button>
        );
      })}
    </div>
  );
}

function VocabFlashcard({ exercise, accent }: { exercise: PublicExercise; accent: string }) {
  const card = exercise.vocabCard;
  if (!card) return null;
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-sky-soft via-white to-brand-soft p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-shadow">{card.partOfSpeech}</p>
            <h2 className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">{card.word}</h2>
            <p className="mt-2 flex flex-col gap-0.5 text-sm font-bold text-muted sm:flex-row sm:items-center sm:gap-2">
              <span className="text-ink">{card.ipa}</span>
              <span className="hidden text-slate-300 sm:inline">•</span>
              <span>
                cara baca: <span className="text-sky-shadow">{card.indoGuide}</span>
              </span>
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-sky shadow-sm">
            <BookOpen className="h-5 w-5" />
          </span>
        </div>
        <p className="mt-4 text-lg font-black text-ink">{card.meaningId}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <AudioButton text={card.word} audioUrl={card.audioUrl} accent={accent} label="Dengarkan kata" variant="sky" />
          <AudioButton
            text={card.word}
            audioUrl={card.audioUrl}
            accent={accent}
            speed="slow"
            label="Lambat 0.68x"
            variant="white"
          />
        </div>
      </div>
      <div className="p-5 sm:p-7">
        <div className="rounded-2xl bg-slate-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black text-ink">{card.exampleEn}</p>
              <p className="mt-1 text-sm font-semibold text-muted">{card.exampleId}</p>
            </div>
            <AudioButton text={card.exampleEn} accent={accent} iconOnly variant="white" label="Putar contoh kalimat" />
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm font-semibold leading-relaxed text-muted">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-shadow" />
          {exercise.prompt}
        </p>
      </div>
    </div>
  );
}

function DialoguePlayer({
  exercise,
  accent,
  revealed,
}: {
  exercise: PublicExercise;
  accent: string;
  revealed?: boolean;
}) {
  const { speakSequence, speaking, activeIndex, cancel } = useSpeechEngine(accent);
  const lines = exercise.dialogue ?? [];
  const segments: SpeechSegment[] = lines.map((line) => ({
    text: line.text,
    role: line.speaker === "Narrator" ? "narrator" : line.genderHint,
    pauseAfterMs: line.speaker === "Narrator" ? 600 : 250,
  }));
  const [speed, setSpeed] = useState<"normal" | "slow">("normal");

  const speakerLabel = (index: number) => {
    const line = lines[index];
    if (!line) return "";
    if (line.speaker === "Narrator") return "Narrator";
    return line.genderHint === "female" ? "Woman" : "Man";
  };

  return (
    <div className="rounded-2xl border border-sky/30 bg-sky-soft/50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => speakSequence(segments, { speed })}
          className="btn-3d btn-sky !min-h-11 !px-4 !text-xs"
        >
          {speaking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {speaking ? "Memutar..." : "Putar dialog"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSpeed("slow");
            speakSequence(segments, { speed: "slow" });
          }}
          className="btn-3d btn-white !min-h-11 !px-3 !text-xs"
        >
          <Headphones className="h-4 w-4" /> Lambat 0.68x
        </button>
        {speaking ? (
          <button type="button" onClick={cancel} className="btn-3d btn-white !min-h-11 !px-3 !text-xs">
            Berhenti
          </button>
        ) : null}
        <span className="ml-auto chip bg-white text-[10px] text-sky-shadow">
          <Volume2 className="h-3 w-3" /> 2 suara
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {lines.map((line, index) => (
          <span
            key={`${line.speaker}-${index}`}
            className={cn(
              "rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wide transition",
              activeIndex === index ? "bg-sky text-white" : "bg-white/80 text-muted",
            )}
          >
            {speakerLabel(index)}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {revealed ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 space-y-2 border-t border-sky/20 pt-3">
            {lines.map((line, index) => (
              <p key={`transcript-${index}`} className="text-sm leading-relaxed">
                <span className="mr-2 font-black text-sky-shadow">{speakerLabel(index)}:</span>
                <span className="font-semibold text-ink">{line.text}</span>
              </p>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ReadingPassage({ exercise }: { exercise: PublicExercise }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <p className="text-[10px] font-black uppercase tracking-wider text-muted">Reading passage</p>
        {exercise.passageTitle ? <p className="text-xs font-black text-ink">{exercise.passageTitle}</p> : null}
      </div>
      <div className="scrollbar-thin max-h-72 overflow-y-auto p-4 text-sm font-semibold leading-7 text-ink sm:text-[15px]">
        {exercise.passage}
      </div>
    </div>
  );
}

function SentenceBuilder({
  exercise,
  value,
  onChange,
  disabled,
  revealed,
}: {
  exercise: PublicExercise;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  revealed?: boolean;
}) {
  const bank = exercise.wordBank ?? [];
  const bankCount = useMemo(() => {
    const map = new Map<string, number>();
    bank.forEach((word) => map.set(word, (map.get(word) ?? 0) + 1));
    return map;
  }, [bank]);
  const selectedCount = useMemo(() => {
    const map = new Map<string, number>();
    value.forEach((word) => map.set(word, (map.get(word) ?? 0) + 1));
    return map;
  }, [value]);

  return (
    <div>
      <div
        className={cn(
          "min-h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-3",
          revealed && "border-solid",
        )}
      >
        {value.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs font-bold text-locked-text">
            Ketuk kata di bawah untuk menyusun kalimat
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {value.map((word, index) => (
              <button
                key={`${word}-${index}`}
                type="button"
                disabled={disabled || revealed}
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                className="rounded-xl border-2 border-sky bg-sky-soft px-3 py-2 text-sm font-black text-ink transition active:translate-y-0.5"
                title="Ketuk untuk menghapus"
              >
                {word}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {bank.map((word, index) => {
          const used = (selectedCount.get(word) ?? 0) >= (bankCount.get(word) ?? 0);
          return (
            <button
              key={`bank-${word}-${index}`}
              type="button"
              disabled={disabled || revealed || used}
              onClick={() => onChange([...value, word])}
              className={cn(
                "rounded-xl border-2 bg-white px-3 py-2 text-sm font-black shadow-[0_2px_0_#e2e8f0] transition active:translate-y-0.5",
                used ? "border-slate-100 text-slate-300" : "border-slate-200 text-ink hover:border-sky",
              )}
            >
              {word}
            </button>
          );
        })}
      </div>
      {value.length > 0 && !revealed ? (
        <button
          type="button"
          onClick={() => onChange([])}
          className="mt-3 text-[11px] font-bold text-muted underline underline-offset-2"
        >
          Hapus semua
        </button>
      ) : null}
    </div>
  );
}

export function ExerciseRenderer({
  exercise,
  value,
  onChange,
  disabled = false,
  revealed = false,
  correctAnswer,
  accent = "en-US",
  hidePrompt = false,
}: {
  exercise: PublicExercise;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  disabled?: boolean;
  revealed?: boolean;
  correctAnswer?: string | string[];
  accent?: string;
  hidePrompt?: boolean;
}) {
  const stringValue = typeof value === "string" ? value : "";
  const arrayValue = Array.isArray(value) ? value : [];

  if (exercise.type === "vocab_intro") {
    return <VocabFlashcard exercise={exercise} accent={accent} />;
  }

  const hasAudio = Boolean(exercise.audioText);

  return (
    <div className="space-y-4">
      {!hidePrompt ? <h2 className="text-lg font-black leading-snug sm:text-xl">{exercise.prompt}</h2> : null}

      {exercise.type === "listening_dialogue" ? (
        <DialoguePlayer exercise={exercise} accent={accent} revealed={revealed} />
      ) : null}

      {exercise.type === "reading_passage" ? <ReadingPassage exercise={exercise} /> : null}

      {hasAudio && exercise.type !== "listening_dialogue" ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sky/20 bg-sky-soft/40 p-3">
          <AudioButton text={exercise.audioText ?? ""} audioUrl={exercise.audioUrl} accent={accent} label="Dengarkan" variant="sky" />
          <AudioButton
            text={exercise.audioText ?? ""}
            audioUrl={exercise.audioUrl}
            accent={accent}
            speed="slow"
            label="Lambat 0.68x"
            variant="white"
          />
          <span className="ml-auto hidden text-[10px] font-bold uppercase tracking-wide text-muted sm:block">
            {exercise.type === "audio_match" ? "Listening" : "Audio prompt"}
          </span>
        </div>
      ) : null}

      {exercise.type === "sentence_builder" ? (
        <SentenceBuilder
          exercise={exercise}
          value={arrayValue}
          onChange={(next) => onChange(next)}
          disabled={disabled}
          revealed={revealed}
        />
      ) : null}

      {exercise.type !== "sentence_builder" ? (
        exercise.options && exercise.options.length > 0 ? (
          <ChoiceList
            options={exercise.options}
            value={stringValue}
            onChange={(next) => onChange(next)}
            disabled={disabled}
            revealed={revealed}
            correctAnswer={correctAnswer}
          />
        ) : exercise.type === "fill_in_blank" ? (
          <input
            className={cn(
              "input-field text-center text-lg font-black",
              revealed && "border-brand bg-brand-soft",
            )}
            placeholder="Ketik jawabanmu..."
            value={stringValue}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled || revealed}
            autoCapitalize="none"
            autoComplete="off"
          />
        ) : null
      ) : null}
    </div>
  );
}
