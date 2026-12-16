"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileText,
  Headphones,
  Loader2,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/cn";

export interface ReviewRow {
  section: "listening" | "structure" | "reading";
  questionId: string;
  correctOption: "A" | "B" | "C" | "D";
  selectedOption: "A" | "B" | "C" | "D" | null;
  correct: boolean;
  explanation: string;
  correction?: string;
  prompt: string;
  options: Record<"A" | "B" | "C" | "D", string>;
  passageTitle?: string;
  passageText?: string;
  dialogue?: Array<{ speaker: "A" | "B"; genderHint: "female" | "male"; text: string }>;
  parts?: Array<{ text: string; label?: "A" | "B" | "C" | "D"; underlined?: boolean }>;
  questionType?: string;
}

export interface ToeflReviewAttempt {
  id: string;
  packageId: string;
  mode: string;
  section: string | null;
  totalScore: number;
  s1Raw: number;
  s1Scaled: number;
  s2Raw: number;
  s2Scaled: number;
  s3Raw: number;
  s3Scaled: number;
  durationSeconds: number;
  createdAt: string;
}

const SECTION_LABEL: Record<ReviewRow["section"], string> = {
  listening: "Listening",
  structure: "Structure",
  reading: "Reading",
};

const SELECTABLE: Array<"all" | ReviewRow["section"]> = ["all", "listening", "structure", "reading"];

export function ToeflReviewClient({
  attempt,
  packageTitle,
  rows,
  totals,
  recommendation,
}: {
  attempt: ToeflReviewAttempt;
  packageTitle: string;
  rows: ReviewRow[];
  totals: Record<"listening" | "structure" | "reading", number>;
  recommendation: { cefr: string; title: string; recommendation: string };
}) {
  const wrongRows = useMemo(() => rows.filter((row) => !row.correct), [rows]);
  const [onlyWrong, setOnlyWrong] = useState(wrongRows.length > 0);
  const [section, setSection] = useState<"all" | ReviewRow["section"]>("all");
  const [visible, setVisible] = useState(20);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = rows;
    if (section !== "all") list = list.filter((row) => row.section === section);
    if (onlyWrong) list = list.filter((row) => !row.correct);
    return list;
  }, [rows, section, onlyWrong]);

  const toggleSelected = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addToMistakes = async (ids: string[]) => {
    if (ids.length === 0) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/toefl/review/${attempt.id}/mistakes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionIds: ids }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal menambahkan ke Mistake Bank.");
        return;
      }
      setMessage(`${data.added} soal ditambahkan ke Mistake Bank. Latih di tab Review.`);
      setSelected(new Set());
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <Link href="/toefl" className="btn-3d btn-white !min-h-10 !px-3 !text-[11px]">
          <ArrowLeft className="h-4 w-4" /> TOEFL dashboard
        </Link>
        <span className="chip bg-toefl-soft text-[10px] text-toefl-shadow">
          <ShieldCheck className="h-3 w-3" /> {attempt.mode}
          {attempt.section ? ` · ${attempt.section}` : ""}
        </span>
      </div>

      <section className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-toefl-soft blur-3xl" />
        <p className="relative text-[10px] font-bold uppercase tracking-[0.16em] text-toefl-shadow">Hasil simulasi</p>
        <div className="relative mt-1 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-ink sm:text-2xl">{packageTitle}</h1>
            <p className="mt-1 text-xs font-medium text-muted">
              {attempt.durationSeconds > 0
                ? `${Math.floor(attempt.durationSeconds / 60)} menit ${attempt.durationSeconds % 60} detik`
                : "Durasi tidak tercatat"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Total score</p>
            <p className="font-display text-5xl font-bold text-toefl-shadow">{attempt.totalScore}</p>
            <p className="text-[10px] font-semibold text-muted">skala 310–677</p>
          </div>
        </div>
        <div className="relative mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "Listening", raw: attempt.s1Raw, scaled: attempt.s1Scaled, total: totals.listening },
            { label: "Structure", raw: attempt.s2Raw, scaled: attempt.s2Scaled, total: totals.structure },
            { label: "Reading", raw: attempt.s3Raw, scaled: attempt.s3Scaled, total: totals.reading },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-toefl/20 bg-toefl-soft p-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">{item.label}</p>
              <p className="font-mono text-lg font-semibold text-toefl-shadow">{item.scaled}</p>
              <p className="text-[9px] font-medium text-muted">
                {item.raw}/{item.total} benar
              </p>
            </div>
          ))}
        </div>
        <div className="relative mt-3 rounded-xl border border-toefl/20 bg-toefl-soft p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-toefl-shadow">Estimasi CEFR {recommendation.cefr}</p>
          <p className="mt-0.5 text-xs font-medium text-ink">{recommendation.recommendation}</p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {SELECTABLE.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setSection(item);
                setVisible(20);
              }}
              className={cn(
                "rounded-lg px-2.5 py-1.5 text-[10px] font-black uppercase transition",
                section === item ? "bg-white text-ink shadow-sm" : "text-muted",
              )}
            >
              {item === "all" ? "Semua" : SECTION_LABEL[item]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setOnlyWrong((value) => !value);
            setVisible(20);
          }}
          className={cn(
            "rounded-xl px-3 py-2 text-[10px] font-black uppercase transition",
            onlyWrong ? "bg-coral-soft text-coral-shadow" : "bg-slate-100 text-muted",
          )}
        >
          {onlyWrong ? `Hanya salah (${wrongRows.length})` : "Semua soal"}
        </button>
        <span className="ml-auto text-[10px] font-bold text-muted">{filtered.length} soal</span>
      </div>

      {message ? (
        <div className="flex items-center gap-2 rounded-xl bg-brand-soft p-3 text-xs font-bold text-brand-shadow">
          <CheckCircle2 className="h-4 w-4" /> {message}
        </div>
      ) : null}
      {error ? (
        <div className="flex items-center gap-2 rounded-xl bg-coral-soft p-3 text-xs font-bold text-coral-shadow">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      ) : null}

      {selected.size > 0 ? (
        <div className="sticky top-2 z-30 flex items-center gap-2 rounded-xl border border-coral/30 bg-white p-2.5 shadow-md">
          <p className="flex-1 text-xs font-black">{selected.size} soal dipilih</p>
          <button type="button" onClick={() => setSelected(new Set())} className="btn-3d btn-white !min-h-9 !px-2 !text-[10px]">
            Batal
          </button>
          <button
            type="button"
            onClick={() => void addToMistakes(Array.from(selected))}
            disabled={saving}
            className="btn-3d btn-coral !min-h-9 !px-2.5 !text-[10px]"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
            {saving ? "Menyimpan..." : "Tambah ke Mistake Bank"}
          </button>
        </div>
      ) : null}

      <div className="space-y-3">
        {filtered.slice(0, visible).map((row) => (
          <article key={row.questionId} className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-2.5">
              <span className="chip bg-slate-100 text-[9px] text-muted">{SECTION_LABEL[row.section]}</span>
              {row.questionType ? (
                <span className="chip bg-slate-100 text-[9px] text-muted">{row.questionType.replace("_", " ")}</span>
              ) : null}
              <span
                className={cn(
                  "chip ml-auto text-[9px]",
                  row.correct ? "bg-brand-soft text-brand-shadow" : "bg-coral-soft text-coral-shadow",
                )}
              >
                {row.correct ? "Benar" : "Salah"}
              </span>
              {!row.correct ? (
                <label className="flex items-center gap-1 text-[10px] font-black text-muted">
                  <input
                    type="checkbox"
                    checked={selected.has(row.questionId)}
                    onChange={() => toggleSelected(row.questionId)}
                    className="h-3.5 w-3.5 accent-coral"
                  />
                  pilih
                </label>
              ) : null}
            </div>

            <div className="space-y-3 p-4">
              {row.parts ? (
                <div className="rounded-xl bg-slate-50 p-3 text-sm font-semibold leading-8">
                  {row.parts.map((part, index) =>
                    part.label && part.underlined ? (
                      <span
                        key={index}
                        className={cn(
                          "mx-0.5 rounded px-0.5 font-bold underline decoration-2 underline-offset-4",
                          part.label === row.correctOption
                            ? "bg-brand-soft text-brand-shadow decoration-brand"
                            : part.label === row.selectedOption
                              ? "bg-coral-soft text-coral-shadow decoration-coral"
                              : "decoration-slate-300",
                        )}
                      >
                        {part.text}
                        <span className="ml-0.5 align-super text-[9px] font-black">({part.label})</span>
                      </span>
                    ) : (
                      <span key={index}>{part.text}</span>
                    ),
                  )}
                </div>
              ) : (
                <p className="text-sm font-black leading-relaxed">{row.prompt}</p>
              )}

              {row.dialogue ? (
                <details className="rounded-xl border border-sky/20 bg-sky-soft/40 p-3">
                  <summary className="flex cursor-pointer items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-sky-shadow">
                    <Headphones className="h-3.5 w-3.5" /> Transkrip audio <ChevronDown className="h-3 w-3" />
                  </summary>
                  <div className="mt-2 space-y-1.5">
                    {row.dialogue.map((line, index) => (
                      <p key={index} className="text-xs leading-relaxed">
                        <span className="mr-1 font-black text-sky-shadow">
                          {line.genderHint === "female" ? "Woman" : "Man"}:
                        </span>
                        {line.text}
                      </p>
                    ))}
                  </div>
                </details>
              ) : null}

              {row.passageText ? (
                <details className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <summary className="flex cursor-pointer items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
                    <BookOpen className="h-3.5 w-3.5" /> {row.passageTitle} <ChevronDown className="h-3 w-3" />
                  </summary>
                  <p className="mt-2 whitespace-pre-line text-xs font-semibold leading-6 text-ink">{row.passageText}</p>
                </details>
              ) : null}

              {row.section === "structure" && row.correction ? (
                <p className="rounded-lg bg-gold-soft px-3 py-2 text-xs font-bold text-[#7a5c00]">
                  Correction: {row.correction}
                </p>
              ) : null}

              <div className="space-y-1.5">
                {(["A", "B", "C", "D"] as const).map((optionKey) => {
                  const isCorrect = optionKey === row.correctOption;
                  const isSelected = optionKey === row.selectedOption;
                  return (
                    <div
                      key={optionKey}
                      className={cn(
                        "flex items-start gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold",
                        isCorrect
                          ? "border-brand bg-brand-soft text-brand-shadow"
                          : isSelected
                            ? "border-coral bg-coral-soft text-coral-shadow"
                            : "border-slate-200 bg-white text-muted",
                      )}
                    >
                      <span className="font-black">{optionKey}</span>
                      <span className="flex-1">{row.options[optionKey]}</span>
                      {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : null}
                      {isSelected && !isCorrect ? <XCircle className="h-3.5 w-3.5 shrink-0" /> : null}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold leading-relaxed text-muted">
                <span className="mr-1 font-black text-ink">Pembahasan:</span>
                {row.explanation}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length > visible ? (
        <button type="button" onClick={() => setVisible((value) => value + 20)} className="btn-3d btn-white w-full">
          Tampilkan {Math.min(20, filtered.length - visible)} soal lagi
        </button>
      ) : null}

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center p-8 text-center">
          {onlyWrong ? <CheckCircle2 className="h-10 w-10 text-brand" /> : <FileText className="h-10 w-10 text-locked-text" />}
          <p className="mt-2 text-sm font-black">
            {onlyWrong ? "Tidak ada jawaban salah di filter ini." : "Tidak ada soal pada filter ini."}
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyWrong(false);
              setSection("all");
            }}
            className="btn-3d btn-white mt-3 !min-h-9 !text-[10px]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Tampilkan semua
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 pb-2 sm:flex-row">
        <Link href="/toefl" className="btn-3d btn-white flex-1">
          <ArrowLeft className="h-4 w-4" /> Kembali ke TOEFL
        </Link>
        <Link
          href={
            attempt.section
              ? `/toefl/test/${attempt.packageId}?mode=practice&section=${attempt.section}`
              : attempt.packageId === "toefl-mini-1"
                ? "/toefl/test/toefl-mini-1?mode=mini"
                : "/toefl/test/toefl-full-1?mode=full"
          }
          className="btn-3d btn-brand flex-1"
        >
          Ulangi simulasi <RotateCcw className="h-4 w-4" />
        </Link>
      </div>

      <p className="pb-2 text-center text-[10px] font-semibold leading-relaxed text-muted">
        Transkrip dan pembahasan hanya tersedia setelah ujian. Skor adalah estimasi, bukan skor resmi ETS.
      </p>
    </main>
  );
}
