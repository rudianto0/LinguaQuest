"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  Loader2,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Volume2,
  X,
} from "lucide-react";
import type {
  PublicToeflListeningQuestion,
  PublicToeflQuestion,
  PublicToeflReadingQuestion,
  PublicToeflStructureQuestion,
  ToeflAnswers,
  ToeflOptionKey,
  ToeflOptions,
  ToeflSectionKey,
} from "@/lib/toefl/types";
import { useSpeechEngine, type SpeechSegment } from "@/hooks/useSpeechEngine";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

export interface RunnerSection {
  key: ToeflSectionKey;
  title: string;
  durationMinutes: number;
  questions: PublicToeflQuestion[];
}

const SECTION_DESCRIPTIONS: Record<ToeflSectionKey, string> = {
  listening: "Pilih jawaban terbaik berdasarkan audio. Transkrip tidak ditampilkan saat ujian.",
  structure: "Lengkapi kalimat atau temukan bagian yang salah.",
  reading: "Baca teks akademik, lalu jawab pertanyaan pemahaman.",
};

function formatTime(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function OptionButton({
  optionKey,
  text,
  selected,
  onClick,
}: {
  optionKey: ToeflOptionKey;
  text: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border-2 bg-white p-3.5 text-left text-sm font-bold leading-snug transition sm:text-[15px]",
        selected ? "border-sky bg-sky-soft" : "border-slate-200 hover:border-sky/50 hover:bg-sky-soft/30",
      )}
    >
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black",
          selected ? "bg-sky text-white" : "bg-slate-100 text-muted",
        )}
      >
        {optionKey}
      </span>
      <span className="flex-1">{text}</span>
    </button>
  );
}

function Choices({
  options,
  selected,
  onSelect,
}: {
  options: ToeflOptions;
  selected: ToeflOptionKey | null;
  onSelect: (key: ToeflOptionKey) => void;
}) {
  return (
    <div className="space-y-2.5">
      {(["A", "B", "C", "D"] as const).map((key) => (
        <OptionButton key={key} optionKey={key} text={options[key]} selected={selected === key} onClick={() => onSelect(key)} />
      ))}
    </div>
  );
}

function ListeningQuestion({
  question,
  selected,
  onSelect,
  accent,
  strictAudio,
  played,
  onPlayed,
}: {
  question: PublicToeflListeningQuestion;
  selected: ToeflOptionKey | null;
  onSelect: (key: ToeflOptionKey) => void;
  accent: string;
  strictAudio: boolean;
  played: boolean;
  onPlayed: () => void;
}) {
  const { speakSequence, speaking, activeIndex, cancel } = useSpeechEngine(accent);
  const segments = useMemo<SpeechSegment[]>(() => {
    const dialogue = question.dialogue.map((line) => ({
      text: line.text,
      role: line.genderHint,
      pauseAfterMs: 250,
    }));
    return [...dialogue, { text: question.prompt, role: "narrator", pauseAfterMs: 0 }];
  }, [question]);

  const locked = strictAudio && played;
  const speakerLabel = (index: number) => {
    if (index >= question.dialogue.length) return "Narrator";
    return question.dialogue[index]?.genderHint === "female" ? "Woman" : "Man";
  };

  const play = () => {
    if (locked && !speaking) return;
    if (!played) onPlayed();
    void speakSequence(segments);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-toefl/25 bg-toefl-soft/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={play}
            disabled={locked && !speaking}
            className="btn-3d btn-sky !min-h-11 !px-4 !text-xs"
          >
            {speaking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {speaking ? "Memutar..." : locked ? "Audio sudah diputar" : "Putar audio"}
          </button>
          {speaking ? (
            <button type="button" onClick={cancel} className="btn-3d btn-white !min-h-11 !px-3 !text-xs">
              Berhenti
            </button>
          ) : null}
          <span className="chip bg-white text-[10px] text-toefl-shadow">
            {strictAudio ? <Lock className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            {strictAudio ? "Full simulation: audio 1x" : "Audio dapat diputar ulang"}
          </span>
          <span className="ml-auto chip bg-white text-[10px] text-muted">Part {question.part}</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {[0, 1, 2, 3, 4, 5].map((bar) => (
            <span
              key={bar}
              className={cn(
                "h-6 w-1.5 rounded-full bg-toefl/40 transition",
                speaking && "animate-pulse",
                speaking && activeIndex !== null && bar === activeIndex % 6 && "bg-toefl",
              )}
              style={{ animationDelay: `${bar * 90}ms` }}
            />
          ))}
          <span className="ml-1 text-[10px] font-black uppercase tracking-wider text-toefl-shadow">
            {speaking && activeIndex !== null ? `Now: ${speakerLabel(activeIndex)}` : "Listening"}
          </span>
          <div className="ml-auto flex gap-1">
            {Array.from(new Set(question.dialogue.map((line) => (line.genderHint === "female" ? "Woman" : "Man")))).map(
              (label) => (
                <span key={label} className="rounded-md bg-white/80 px-1.5 py-0.5 text-[9px] font-black text-muted">
                  {label}
                </span>
              ),
            )}
            <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[9px] font-black text-muted">Narrator</span>
          </div>
        </div>
      </div>

      <p className="rounded-xl bg-slate-50 p-3 text-sm font-black leading-relaxed">{question.prompt}</p>
      <Choices options={question.options} selected={selected} onSelect={onSelect} />
    </div>
  );
}

function StructureQuestion({
  question,
  selected,
  onSelect,
}: {
  question: PublicToeflStructureQuestion;
  selected: ToeflOptionKey | null;
  onSelect: (key: ToeflOptionKey) => void;
}) {
  return (
    <div className="space-y-4">
      {question.part === "A" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-base font-bold leading-relaxed sm:text-lg">
          {question.prompt}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-base font-semibold leading-8 sm:text-lg">
          {question.sentenceSegments?.map((segment, index) =>
            segment.label && segment.underlined ? (
              <button
                key={`${segment.label}-${index}`}
                type="button"
                onClick={() => onSelect(segment.label as ToeflOptionKey)}
                className={cn(
                  "mx-0.5 rounded px-0.5 font-bold underline decoration-2 underline-offset-4 transition",
                  selected === segment.label
                    ? "bg-sky-soft text-sky-shadow decoration-sky"
                    : "text-ink decoration-coral hover:bg-sky-soft/50",
                )}
              >
                {segment.text}
                <span className="ml-0.5 align-super text-[9px] font-black not-italic text-coral-shadow">({segment.label})</span>
              </button>
            ) : (
              <span key={index}>{segment.text}</span>
            ),
          )}
        </div>
      )}
      <p className="text-[11px] font-bold text-muted">
        {question.part === "B"
          ? "Pilih segmen bergaris bawah yang salah, atau gunakan tombol A–D di bawah."
          : "Pilih opsi yang melengkapi kalimat dengan benar."}
      </p>
      <Choices options={question.options} selected={selected} onSelect={onSelect} />
    </div>
  );
}

function PassageBody({ question }: { question: PublicToeflReadingQuestion }) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-wider text-muted">{question.passageTitle}</p>
      <div className="mt-2 whitespace-pre-line text-sm font-semibold leading-7 text-ink">{question.passageText}</div>
    </div>
  );
}

function ReadingQuestion({
  question,
  selected,
  onSelect,
}: {
  question: PublicToeflReadingQuestion;
  selected: ToeflOptionKey | null;
  onSelect: (key: ToeflOptionKey) => void;
}) {
  const [passageOpen, setPassageOpen] = useState(false);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-140px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 scrollbar-thin">
          <PassageBody question={question} />
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setPassageOpen(true)}
          className="btn-3d btn-white mb-3 w-full !min-h-10 !text-[11px] lg:hidden"
        >
          <BookOpen className="h-4 w-4" /> Lihat teks bacaan
        </button>
        <p className="rounded-xl bg-slate-50 p-3 text-sm font-black leading-relaxed">{question.prompt}</p>
        <div className="mt-3">
          <Choices options={question.options} selected={selected} onSelect={onSelect} />
        </div>
      </div>

      <AnimatePresence>
        {passageOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end bg-ink/40 backdrop-blur-sm lg:hidden"
            onClick={() => setPassageOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="max-h-[86dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-black">Reading Passage</p>
                <button
                  type="button"
                  onClick={() => setPassageOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-muted"
                  aria-label="Tutup bacaan"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <PassageBody question={question} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function ToeflTestRunner({
  packageId,
  packageTitle,
  mode,
  practiceSection,
  sections,
  accent,
}: {
  packageId: string;
  packageTitle: string;
  mode: "mini" | "full" | "practice";
  practiceSection?: ToeflSectionKey;
  sections: RunnerSection[];
  accent: string;
}) {
  const router = useRouter();
  const storageKey = `lq-toefl:${packageId}:${mode}:${practiceSection ?? "all"}`;
  const [hydrated, setHydrated] = useState(false);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<ToeflAnswers>({});
  const [remaining, setRemaining] = useState(() => (sections[0]?.durationMinutes ?? 0) * 60);
  const [elapsed, setElapsed] = useState(0);
  const [playedGroups, setPlayedGroups] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const submittedRef = useRef(false);
  const autoAdvanceRef = useRef(false);
  const hydrationRef = useRef(false);

  const section = sections[Math.min(sectionIndex, sections.length - 1)];
  const question = section?.questions[Math.min(questionIndex, section.questions.length - 1)];
  const strictAudio = mode === "full";

  useEffect(() => {
    if (hydrationRef.current) return;
    hydrationRef.current = true;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as {
          answers?: ToeflAnswers;
          sectionIndex?: number;
          questionIndex?: number;
          remainingSeconds?: number;
          elapsedSeconds?: number;
          playedGroups?: string[];
        };
        const safeSection = Math.max(0, Math.min(sections.length - 1, saved.sectionIndex ?? 0));
        setAnswers(saved.answers ?? {});
        setSectionIndex(safeSection);
        setQuestionIndex(
          Math.max(0, Math.min(sections[safeSection].questions.length - 1, saved.questionIndex ?? 0)),
        );
        setRemaining(
          typeof saved.remainingSeconds === "number"
            ? saved.remainingSeconds
            : sections[safeSection].durationMinutes * 60,
        );
        setElapsed(saved.elapsedSeconds ?? 0);
        if (Array.isArray(saved.playedGroups)) setPlayedGroups(new Set(saved.playedGroups));
        setNotice("Progres ujian dipulihkan dari perangkat ini.");
      } else {
        setRemaining(sections[0].durationMinutes * 60);
      }
    } catch {
      setRemaining(sections[0].durationMinutes * 60);
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated || submittedRef.current) return;
    const payload = {
      answers,
      sectionIndex,
      questionIndex,
      remainingSeconds: remaining,
      elapsedSeconds: elapsed,
      playedGroups: Array.from(playedGroups),
      savedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Storage full or disabled: the exam still works in memory.
    }
  }, [hydrated, answers, sectionIndex, questionIndex, remaining, elapsed, playedGroups, storageKey]);

  useEffect(() => {
    if (!hydrated || submittedRef.current) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => value + 1);
      if (mode !== "practice") setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hydrated, mode]);

  useEffect(() => {
    if (!hydrated || mode === "practice" || remaining > 0 || submittedRef.current) return;
    if (autoAdvanceRef.current) return;
    autoAdvanceRef.current = true;
    if (sectionIndex < sections.length - 1) {
      setNotice("Waktu seksi habis. Lanjut ke seksi berikutnya...");
      const nextIndex = sectionIndex + 1;
      window.setTimeout(() => {
        setSectionIndex(nextIndex);
        setQuestionIndex(0);
        setRemaining(sections[nextIndex].durationMinutes * 60);
        autoAdvanceRef.current = false;
      }, 900);
    } else {
      setNotice("Waktu ujian habis. Jawaban dikirim otomatis...");
      window.setTimeout(() => {
        autoAdvanceRef.current = false;
        void submitExam();
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, hydrated, mode, sectionIndex, sections.length]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const goToSection = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= sections.length) return;
    setSectionIndex(nextIndex);
    setQuestionIndex(0);
    setRemaining(sections[nextIndex].durationMinutes * 60);
    autoAdvanceRef.current = false;
    setPaletteOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitExam = useCallback(async () => {
    if (submittedRef.current || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/toefl/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          mode,
          section: practiceSection,
          answers,
          durationSeconds: elapsed,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mengirim hasil TOEFL.");
        return;
      }
      submittedRef.current = true;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      router.push(`/toefl/review/${data.attemptId}`);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }, [answers, elapsed, mode, packageId, practiceSection, router, storageKey, submitting]);

  const currentSelected = question ? answers[question.id] ?? null : null;
  const answeredInSection = section ? section.questions.filter((item) => answers[item.id]).length : 0;
  const totalInSection = section?.questions.length ?? 0;
  const isLastQuestion = questionIndex === totalInSection - 1;
  const isLastSection = sectionIndex === sections.length - 1;

  const next = () => {
    if (!isLastQuestion) {
      setQuestionIndex((value) => value + 1);
      setPaletteOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!isLastSection) {
      goToSection(sectionIndex + 1);
      return;
    }
    setConfirmOpen(true);
  };

  const timerDanger = mode !== "practice" && remaining <= 60;
  const timerWarning = mode !== "practice" && remaining <= 300 && remaining > 60;

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 pb-28 pt-4 sm:px-6">
      <header className="flex flex-wrap items-center gap-3">
        <Link
          href="/toefl"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-muted shadow-sm ring-1 ring-slate-200 hover:text-ink"
          aria-label="Keluar dari simulasi"
        >
          <X className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-toefl-shadow">
            <ShieldCheck className="h-3 w-3" /> TOEFL ITP {mode === "full" ? "Full Simulation" : mode === "mini" ? "Mini Diagnostic" : "Section Practice"}
          </p>
          <p className="truncate text-sm font-black">{packageTitle}</p>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-sm font-semibold",
            timerDanger
              ? "bg-coral-soft text-coral-shadow"
              : timerWarning
                ? "bg-gold-soft text-gold-shadow"
                : "bg-white text-ink ring-1 ring-border",
          )}
        >
          <Clock className="h-4 w-4" />
          {mode === "practice" ? formatTime(elapsed) : formatTime(remaining)}
        </div>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {sections.map((item, index) => (
          <span
            key={item.key}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wide",
              index === sectionIndex
                ? "bg-toefl text-white"
                : index < sectionIndex
                  ? "bg-brand-soft text-brand-shadow"
                  : "bg-white text-muted ring-1 ring-slate-200",
            )}
          >
            {index < sectionIndex ? <CheckCircle2 className="h-3 w-3" /> : <span>{index + 1}</span>}
            {item.title}
          </span>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">
              Section {sectionIndex + 1} · {section?.title}
            </p>
            <p className="mt-1 text-sm font-semibold text-muted">{SECTION_DESCRIPTIONS[section?.key ?? "listening"]}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip bg-slate-100 text-[10px] text-muted">
              {answeredInSection}/{totalInSection} terjawab
            </span>
            <button
              type="button"
              onClick={() => setPaletteOpen((value) => !value)}
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-black text-muted"
            >
              Navigasi <ChevronDown className={cn("h-3 w-3 transition", paletteOpen && "rotate-180")} />
            </button>
          </div>
        </div>

        {paletteOpen ? (
          <div className="mt-3 grid grid-cols-10 gap-1.5 rounded-xl bg-slate-50 p-2">
            {section?.questions.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setQuestionIndex(index);
                  setPaletteOpen(false);
                }}
                className={cn(
                  "flex h-7 items-center justify-center rounded-md text-[10px] font-black",
                  answers[item.id]
                    ? "bg-brand text-white"
                    : index === questionIndex
                      ? "bg-toefl text-white"
                      : "bg-white text-muted ring-1 ring-slate-200",
                )}
              >
                {index + 1}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-3 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-locked">
            <div
              className="h-full rounded-full bg-gradient-to-r from-toefl to-sky"
              style={{ width: `${Math.round((answeredInSection / Math.max(1, totalInSection)) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-muted">
            {question?.number ?? 0}/{totalInSection}
          </span>
        </div>
      </div>

      {notice ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-gold/40 bg-gold-soft p-3 text-xs font-bold text-gold-shadow">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
        </div>
      ) : null}
      {error ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-coral/30 bg-coral-soft p-3 text-xs font-bold text-coral-shadow">
          <AlertTriangle className="h-4 w-4" /> {error}
          <button type="button" onClick={() => void submitExam()} className="ml-auto underline">
            Coba kirim lagi
          </button>
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {question ? (
          <motion.section
            key={question.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.15 }}
            className="mt-5"
          >
            {question.section === "listening" ? (
              <ListeningQuestion
                question={question}
                selected={currentSelected}
                onSelect={(key) => setAnswers((previous) => ({ ...previous, [question.id]: key }))}
                accent={accent}
                strictAudio={strictAudio}
                played={playedGroups.has(question.groupId ?? question.id)}
                onPlayed={() =>
                  setPlayedGroups((previous) => new Set(previous).add(question.groupId ?? question.id))
                }
              />
            ) : question.section === "structure" ? (
              <StructureQuestion
                question={question}
                selected={currentSelected}
                onSelect={(key) => setAnswers((previous) => ({ ...previous, [question.id]: key }))}
              />
            ) : (
              <ReadingQuestion
                question={question}
                selected={currentSelected}
                onSelect={(key) => setAnswers((previous) => ({ ...previous, [question.id]: key }))}
              />
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={questionIndex === 0}
            onClick={() => {
              setQuestionIndex((value) => Math.max(0, value - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="btn-3d btn-white !min-h-11 !px-3 !text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Sebelumnya
          </button>
          <p className="hidden flex-1 text-center text-[10px] font-semibold text-muted sm:block">
            {mode === "full"
              ? "Full simulation: tidak dapat kembali ke seksi sebelumnya."
              : mode === "mini"
                ? "Mini diagnostic: timer berjalan per seksi."
                : "Practice mode: audio dapat diputar ulang, timer hanya pencatat waktu."}
          </p>
          <button
            type="button"
            onClick={next}
            disabled={!currentSelected && !isLastQuestion}
            className="btn-3d btn-brand ml-auto !min-h-11 flex-1 !text-xs sm:flex-none sm:!px-6"
          >
            {!isLastQuestion ? (
              <>
                Berikutnya <ArrowRight className="h-4 w-4" />
              </>
            ) : isLastSection ? (
              <>
                Selesai & lihat skor <CheckCircle2 className="h-4 w-4" />
              </>
            ) : (
              <>
                Seksi berikutnya <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Selesaikan simulasi TOEFL?">
        <p className="rounded-xl bg-sky-soft p-3 text-sm font-semibold text-sky-shadow">
          {Object.values(answers).filter(Boolean).length} jawaban telah tersimpan. Setelah dikirim, skor dan pembahasan
          akan tersedia.
        </p>
        {mode === "full" ? (
          <p className="mt-2 flex items-start gap-2 rounded-xl bg-gold-soft p-3 text-xs font-semibold text-[#7a5c00]">
            <Lock className="mt-0.5 h-3.5 w-3.5" /> Full simulation hanya mengizinkan satu kali putar audio per soal.
          </p>
        ) : null}
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className="btn-3d btn-white flex-1">
            Kembali
          </button>
          <button type="button" onClick={() => void submitExam()} disabled={submitting} className="btn-3d btn-brand flex-1">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitting ? "Menilai..." : "Kirim & lihat skor"}
          </button>
        </div>
      </Modal>

      {submitting ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
          <div className="card flex items-center gap-3 px-5 py-4">
            <Loader2 className="h-5 w-5 animate-spin text-toefl" />
            <p className="text-sm font-black">Menghitung skor TOEFL...</p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
