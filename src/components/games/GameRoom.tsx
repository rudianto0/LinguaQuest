"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  DoorOpen,
  Loader2,
  Lock,
  Medal,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import type { GameStateResponse, LeaderboardRow, QuizOption } from "@/lib/minigame-types";
import { Modal } from "@/components/ui/Modal";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { cn } from "@/lib/cn";

const OPTION_KEYS: QuizOption[] = ["A", "B", "C", "D"];
const DEFAULT_POLL_MS = 800;
const FALLBACK_QUESTION_MS = 12_000;
const FALLBACK_REVEAL_MS = 3_000;
const ANSWER_RACE_CODES = new Set([
  "QUESTION_CLOSED",
  "TIME_UP",
  "ANSWER_LOCKED",
  "QUESTION_CHANGED",
]);
const READY_RACE_CODES = new Set(["GAME_ALREADY_STARTED", "ROOM_NOT_WAITING"]);
const REVIEW_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "wrong", label: "Salah" },
  { key: "empty", label: "Kosong" },
] as const;
type ReviewFilter = (typeof REVIEW_FILTERS)[number]["key"];

class GameRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "GameRequestError";
    this.status = status;
    this.code = code;
  }
}

function isRaceError(error: unknown, codes: Set<string>): boolean {
  if (!(error instanceof GameRequestError) || error.status !== 409) return false;
  return !error.code || codes.has(error.code);
}

function errorMessage(data: { error?: string; redirectTo?: string } | null): string {
  return data?.error ?? "Terjadi kesalahan. Coba lagi.";
}

function remainingMs(iso: string | null, now: number): number {
  if (!iso) return 0;
  return Math.max(0, new Date(iso).getTime() - now);
}

export function GameRoom({ code, sfxEnabled }: { code: string; sfxEnabled: boolean }) {
  const router = useRouter();
  const { playCorrect, playWrong, playFanfare, playTap } = useSoundEffects(sfxEnabled);

  const [state, setState] = useState<GameStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<QuizOption | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<"close" | "leave" | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [showReview, setShowReview] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");

  const offsetRef = useRef(0);
  const statusRef = useRef<string>("");
  const fatalRef = useRef(false);
  const revealKeyRef = useRef("");
  const finishedSoundRef = useRef(false);
  const pollMsRef = useRef(DEFAULT_POLL_MS);
  const refreshSeqRef = useRef(0);
  const answeredIndexRef = useRef<number | null>(null);
  const answeringRef = useRef(false);
  const readyRef = useRef(false);

  const refresh = useCallback(async () => {
    const seq = ++refreshSeqRef.current;
    try {
      const response = await fetch(`/api/games/rooms/${code}/state`, { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) {
          router.push("/login");
          fatalRef.current = true;
          return;
        }
        // Ignore responses from an older request that a newer one already replaced.
        if (seq !== refreshSeqRef.current) return;
        setError(errorMessage(data));
        if (response.status === 403 || response.status === 404) fatalRef.current = true;
        return;
      }
      if (seq !== refreshSeqRef.current) return;
      setState(data as GameStateResponse);
      offsetRef.current = new Date(data.room.serverNow).getTime() - Date.now();
      statusRef.current = data.room.status;
      pollMsRef.current = data.room.rules?.pollMs ?? DEFAULT_POLL_MS;
      setError(null);
    } catch {
      if (seq === refreshSeqRef.current) setError("Tidak dapat terhubung ke server.");
    } finally {
      if (seq === refreshSeqRef.current) setLoading(false);
    }
  }, [code, router]);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const loop = async () => {
      await refresh();
      if (cancelled || fatalRef.current) return;
      if (statusRef.current === "finished" || statusRef.current === "closed") return;
      timer = window.setTimeout(loop, pollMsRef.current);
    };

    void loop();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [refresh]);

  useEffect(() => {
    if (!state || state.room.status !== "playing") return;
    const interval = window.setInterval(() => setClock(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [state]);

  useEffect(() => {
    setSelected(null);
    answeredIndexRef.current = null;
    answeringRef.current = false;
  }, [state?.room.currentQuestionIndex, state?.room.status]);

  useEffect(() => {
    const reveal = state?.room.reveal;
    if (!reveal || reveal.yourCorrect === null) return;
    const key = `${state?.room.currentQuestionIndex}:reveal`;
    if (revealKeyRef.current === key) return;
    revealKeyRef.current = key;
    if (reveal.yourCorrect) playCorrect();
    else playWrong();
  }, [state, playCorrect, playWrong]);

  useEffect(() => {
    if (state?.room.status !== "finished" || finishedSoundRef.current) return;
    finishedSoundRef.current = true;
    playFanfare();
  }, [state?.room.status, playFanfare]);

  useEffect(() => {
    if (state?.room.status !== "closed") return;
    const timer = window.setTimeout(() => router.push("/games"), 2500);
    return () => window.clearTimeout(timer);
  }, [state?.room.status, router]);

  const now = clock + offsetRef.current;
  const room = state?.room;
  const isReveal = room?.phase === "reveal";
  const questionMs = room?.rules.questionMs ?? FALLBACK_QUESTION_MS;
  const revealMs = room?.rules.revealMs ?? FALLBACK_REVEAL_MS;
  const questionEndsAtMs = room?.questionStartedAt
    ? new Date(room.questionStartedAt).getTime() + questionMs
    : 0;
  const remaining = isReveal
    ? remainingMs(room?.phaseEndsAt ?? null, now)
    : Math.max(0, questionEndsAtMs - now);
  const totalForPhase = isReveal ? revealMs : questionMs;
  const progress = Math.min(100, Math.max(0, (remaining / totalForPhase) * 100));
  const seconds = Math.ceil(remaining / 1000);
  const questionSeconds = Math.round(questionMs / 1000);
  const locallyAnswered = room ? answeredIndexRef.current === room.currentQuestionIndex : false;
  const answered = Boolean(room?.you.hasAnswered) || locallyAnswered;
  const timeUp = Boolean(room) && !isReveal && remaining <= 0;

  const reviewItems = room?.review ?? [];
  const reviewCorrect = reviewItems.filter((item) => item.yourCorrect === true).length;
  const reviewWrong = reviewItems.filter((item) => item.yourCorrect === false).length;
  const reviewEmpty = reviewItems.filter((item) => item.yourSelectedOption === null).length;
  const visibleReview = reviewItems.filter((item) => {
    if (reviewFilter === "wrong") return item.yourCorrect === false;
    if (reviewFilter === "empty") return item.yourSelectedOption === null;
    return true;
  });

  const post = async (action: string, body?: unknown) => {
    const response = await fetch(`/api/games/rooms/${code}/${action}`, {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new GameRequestError(
        errorMessage(data),
        response.status,
        typeof data?.code === "string" ? data.code : undefined,
      );
    }
    return data;
  };

  const setReady = async (ready: boolean) => {
    if (busy || readyRef.current) return;
    readyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await post("ready", { ready });
      await refresh();
    } catch (caught) {
      if (isRaceError(caught, READY_RACE_CODES)) {
        // The game already started because everyone became ready: just resync.
        await refresh();
        return;
      }
      setError(caught instanceof Error ? caught.message : "Gagal mengubah status siap.");
    } finally {
      readyRef.current = false;
      setBusy(false);
    }
  };

  const closeRoom = async () => {
    setBusy(true);
    try {
      await post("close");
      setConfirm(null);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menutup room.");
    } finally {
      setBusy(false);
    }
  };

  const leaveRoom = async () => {
    setBusy(true);
    try {
      await post("leave");
      router.push("/games");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal keluar dari room.");
      setBusy(false);
    }
  };

  const answer = async (option: QuizOption) => {
    if (
      !room ||
      room.status !== "playing" ||
      isReveal ||
      busy ||
      answeringRef.current ||
      room.you.hasAnswered ||
      answeredIndexRef.current === room.currentQuestionIndex ||
      remaining <= 0
    ) {
      return;
    }
    const questionIndex = room.currentQuestionIndex;
    answeringRef.current = true;
    answeredIndexRef.current = questionIndex;
    setSelected(option);
    setBusy(true);
    playTap();
    try {
      await post("answer", { option, questionIndex });
      await refresh();
    } catch (caught) {
      setSelected(null);
      if (isRaceError(caught, ANSWER_RACE_CODES)) {
        // Losing the race with reveal/time is expected; resync silently.
        await refresh();
        return;
      }
      answeredIndexRef.current = null;
      setError(caught instanceof Error ? caught.message : "Gagal mengirim jawaban.");
      await refresh();
    } finally {
      answeringRef.current = false;
      setBusy(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Gagal menyalin kode room.");
    }
  };

  if (loading) {
    return (
      <div className="card flex min-h-[50vh] items-center justify-center p-8">
        <p className="flex items-center gap-2 text-sm font-black text-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Menghubungkan ke Arena...
        </p>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="card mx-auto max-w-lg p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral-shadow">
          <XCircle className="h-7 w-7" />
        </span>
        <h1 className="mt-3 text-xl font-black">Room tidak bisa dibuka</h1>
        <p className="mt-1 text-sm font-semibold text-muted">{error ?? "Room tidak ditemukan."}</p>
        <Link href="/games" className="btn-3d btn-brand mt-5 w-full">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Arena
        </Link>
      </div>
    );
  }

  if (room.status === "closed") {
    const reason =
      room.closedReason === "host_closed"
        ? "Host telah menutup room."
        : room.closedReason === "expired"
          ? "Room kedaluwarsa karena tidak dimulai."
          : room.closedReason === "host_left"
            ? "Host keluar dari room."
            : "Room sudah tidak aktif.";
    return (
      <div className="card mx-auto max-w-lg p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-muted">
          <DoorOpen className="h-7 w-7" />
        </span>
        <h1 className="mt-3 text-xl font-black">Room ditutup</h1>
        <p className="mt-1 text-sm font-semibold text-muted">{reason}</p>
        <p className="mt-2 text-[11px] font-bold text-muted">Mengarahkan kembali ke Arena...</p>
        <Link href="/games" className="btn-3d btn-brand mt-5 w-full">
          <ArrowLeft className="h-4 w-4" /> Kembali sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/games" className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Arena
        </Link>
        <div className="flex items-center gap-2">
          <span className="chip bg-toefl-soft text-toefl-shadow">
            <Swords className="h-3.5 w-3.5" /> Room {code}
          </span>
          <span className="chip bg-white text-muted ring-1 ring-slate-200">
            Level {room.targetLevel}
          </span>
          {room.you.isHost && room.status !== "finished" ? (
            <button
              type="button"
              onClick={() => setConfirm("close")}
              className="btn-3d btn-white !min-h-9 !px-2.5 !text-[10px]"
            >
              Tutup Room
            </button>
          ) : null}
          {!room.you.isHost && room.status !== "finished" ? (
            <button
              type="button"
              onClick={() => setConfirm("leave")}
              className="btn-3d btn-white !min-h-9 !px-2.5 !text-[10px]"
            >
              <DoorOpen className="h-3.5 w-3.5" /> Keluar
            </button>
          ) : null}
        </div>
      </header>

      {error ? (
        <p className="rounded-xl border border-coral/30 bg-coral-soft p-3 text-xs font-bold text-coral-shadow">
          {error}
        </p>
      ) : null}

      <AnimatePresence mode="wait">
        {room.status === "waiting" ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]"
          >
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-toefl to-[#4f46e5] p-6 text-white sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Room Code</p>
              <p className="mt-1 text-5xl font-black tracking-[0.22em] sm:text-6xl">{code}</p>
              <button
                type="button"
                onClick={copyCode}
                className="btn-3d mt-4 bg-white/15 !border-b-white/20 text-white backdrop-blur hover:bg-white/20"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Tersalin" : "Copy Kode"}
              </button>
              <div className="mt-6 rounded-2xl bg-black/15 p-4">
                <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white/80">
                  <Sparkles className="h-3.5 w-3.5" /> Estimasi Level Soal
                </p>
                <p className="mt-1 text-2xl font-black">{room.targetLevel}</p>
                <p className="text-[11px] font-semibold text-white/70">
                  Dihitung dari level tengah seluruh pemain di room.
                </p>
              </div>
              <p className="mt-4 text-[11px] font-semibold text-white/70">
                {room.rules.minPlayers}–{room.rules.maxPlayers} pemain · {room.totalQuestions} soal ·{" "}
                {questionSeconds} detik per soal · bonus +1 untuk jawaban benar tercepat. Jawaban terkunci
                setelah dipilih.
              </p>
            </section>

            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted">
                  <Users className="h-4 w-4" /> Pemain
                </h2>
                <span className="chip bg-slate-100 text-muted">{room.players.length}/{room.rules.maxPlayers}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {Array.from({ length: room.rules.maxPlayers }).map((_, index) => {
                  const player = room.players[index];
                  return player ? (
                    <div
                      key={player.playerId}
                      className={cn(
                        "rounded-2xl border p-3",
                        player.isReady
                          ? "border-brand/40 bg-brand-soft/60"
                          : "border-toefl/20 bg-toefl-soft/40",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-black text-toefl-shadow">
                          {player.displayName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-black">{player.displayName}</span>
                          <span className="block text-[10px] font-bold text-muted">Level {player.level}</span>
                        </span>
                        {player.isHost ? <Crown className="h-4 w-4 shrink-0 text-gold-shadow" /> : null}
                      </div>
                      <p
                        className={cn(
                          "mt-2 flex items-center gap-1 text-[10px] font-black uppercase tracking-wide",
                          player.isReady ? "text-brand-shadow" : "text-locked-text",
                        )}
                      >
                        {player.isReady ? <Check className="h-3 w-3" /> : null}
                        {player.isReady ? "Siap" : "Belum siap"}
                      </p>
                    </div>
                  ) : (
                    <div
                      key={`slot-${index}`}
                      className="flex min-h-[84px] items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-3 text-[10px] font-bold text-locked-text"
                    >
                      Slot kosong
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border border-gold/50 bg-gold-soft p-3.5 text-[#6b5200]">
                  <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide">
                    <AlertTriangle className="h-3.5 w-3.5" /> Aturan main
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] font-semibold leading-snug">
                    <li className="flex items-start gap-1.5">
                      <Lock className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>
                        <strong className="font-black">Jawaban terkunci setelah dipilih</strong> — tidak bisa
                        diganti.
                      </span>
                    </li>
                    <li>
                      • {room.totalQuestions} soal acak sesuai level room · {questionSeconds} detik per soal ·
                      bonus +1 untuk jawaban benar tercepat.
                    </li>
                    <li>• Game mulai otomatis saat semua pemain menekan &quot;Saya siap&quot;.</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setReady(!room.you.isReady)}
                  disabled={busy}
                  className={cn("btn-3d w-full", room.you.isReady ? "btn-white" : "btn-brand")}
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {room.you.isReady ? "Batalkan siap" : "Saya sudah baca & siap"}
                </button>

                <p className="text-center text-[11px] font-bold text-muted">
                  {room.readyCount}/{room.players.length} pemain siap
                  {room.players.length < room.rules.minPlayers
                    ? ` · butuh minimal ${room.rules.minPlayers} pemain`
                    : room.canStart
                      ? " · memulai game..."
                      : " · menunggu pemain lain siap"}
                </p>
              </div>
            </section>
          </motion.div>
        ) : null}

        {room.status === "playing" ? (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <div className="card p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-black uppercase tracking-wider text-muted">
                  Soal {room.currentQuestionIndex + 1}/{room.totalQuestions}
                </span>
                <span
                  className={cn(
                    "chip",
                    isReveal
                      ? "bg-gold-soft text-[#8a6a00]"
                      : progress > 50
                        ? "bg-toefl-soft text-toefl-shadow"
                        : progress > 20
                          ? "bg-coral-soft text-coral-shadow"
                          : "bg-[#ffe4e6] text-[#be123c]",
                  )}
                >
                  <Timer className="h-3.5 w-3.5" />
                  {isReveal ? "Reveal" : `${seconds} dtk`}
                </span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-locked">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-200",
                    isReveal
                      ? "bg-gold"
                      : progress > 50
                        ? "bg-toefl"
                        : progress > 20
                          ? "bg-coral"
                          : "bg-[#f43f5e]",
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {room.players.map((player) => (
                  <span
                    key={player.playerId}
                    className={cn(
                      "chip text-[10px]",
                      player.hasAnswered
                        ? "bg-brand-soft text-brand-shadow"
                        : "bg-white text-muted ring-1 ring-slate-200",
                    )}
                  >
                    {player.hasAnswered ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-300" />
                    )}
                    {player.displayName}
                    {player.isHost ? <Crown className="h-3 w-3 text-gold-shadow" /> : null}
                  </span>
                ))}
              </div>
            </div>

            <motion.section
              key={room.currentQuestionIndex}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.18 }}
              className="card p-5 sm:p-6"
            >
              <p className="text-lg font-black leading-snug sm:text-xl">{room.question?.prompt}</p>

              <div className="mt-4 space-y-2">
                {OPTION_KEYS.map((option) => {
                  const value = room.question?.options[option] ?? "";
                  const selectedOption = selected ?? room.you.selectedOption;
                  const isSelected = selectedOption === option;
                  const isCorrect = isReveal && room.reveal?.correctOption === option;
                  const isWrong = isReveal && isSelected && room.reveal?.correctOption !== option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => answer(option)}
                      disabled={
                        isReveal || busy || answered || timeUp || room.players.length < 2
                      }
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3.5 text-left text-sm font-bold leading-snug transition sm:text-base",
                        isCorrect && "border-brand bg-brand-soft",
                        isWrong && "border-coral bg-coral-soft",
                        !isReveal && isSelected && "border-toefl bg-toefl-soft",
                        !isReveal &&
                          !isSelected &&
                          "border-slate-200 hover:border-toefl/50 hover:bg-toefl-soft/30",
                        !isReveal && answered && !isSelected && "opacity-50",
                        isReveal && !isCorrect && !isWrong && "border-slate-200 opacity-60",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black",
                          isCorrect
                            ? "bg-brand text-white"
                            : isWrong
                              ? "bg-coral text-white"
                              : isSelected
                                ? "bg-toefl text-white"
                                : "bg-slate-100 text-muted",
                        )}
                      >
                        {option}
                      </span>
                      <span className="flex-1">{value}</span>
                      {!isReveal && isSelected && answered ? (
                        <Lock className="h-4 w-4 shrink-0 text-toefl-shadow" />
                      ) : null}
                      {isCorrect ? <CheckCircle2 className="h-5 w-5 text-brand-shadow" /> : null}
                      {isWrong ? <XCircle className="h-5 w-5 text-coral-shadow" /> : null}
                    </button>
                  );
                })}
              </div>

              {!isReveal && answered ? (
                <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-xl bg-slate-50 p-3 text-center text-xs font-bold text-muted">
                  <Lock className="h-3.5 w-3.5 text-toefl-shadow" />
                  <span>Jawaban terkunci.</span>
                  <span>Menunggu pemain lain...</span>
                </p>
              ) : null}

              {!isReveal && !answered && timeUp ? (
                <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs font-bold text-muted">
                  <Timer className="h-3.5 w-3.5 text-coral-shadow" />
                  Waktu habis. Menunggu jawaban pemain lain...
                </p>
              ) : null}

              {isReveal && room.reveal ? (
                <div
                  className={cn(
                    "mt-4 rounded-2xl p-4",
                    room.reveal.yourCorrect === true
                      ? "bg-brand-soft"
                      : room.reveal.yourCorrect === false
                        ? "bg-coral-soft"
                        : "bg-slate-50",
                  )}
                >
                  <p
                    className={cn(
                      "text-sm font-black",
                      room.reveal.yourCorrect === true
                        ? "text-brand-shadow"
                        : room.reveal.yourCorrect === false
                          ? "text-coral-shadow"
                          : "text-muted",
                    )}
                  >
                    {room.reveal.yourCorrect === true
                      ? "Jawabanmu benar!"
                      : room.reveal.yourCorrect === false
                        ? "Jawabanmu salah."
                        : "Kamu tidak menjawab."}
                  </p>
                  <p className="mt-1 text-xs font-bold text-ink">
                    Jawaban benar:{" "}
                    <span className="font-black">
                      {room.reveal.correctOption}. {room.question?.options[room.reveal.correctOption]}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] font-semibold leading-relaxed text-muted">
                    {room.reveal.explanation}
                  </p>
                </div>
              ) : null}
            </motion.section>

            <p className="text-center text-[10px] font-bold uppercase tracking-wider text-muted">
              Skor & leaderboard disembunyikan sampai game selesai.
            </p>
          </motion.div>
        ) : null}

        {room.status === "finished" ? (
          <motion.div key="finished" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <section className="card relative overflow-hidden p-5 text-center sm:p-7">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-gold-soft to-transparent" />
              <div className="relative">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-soft text-gold-shadow">
                  <Trophy className="h-8 w-8" />
                </span>
                <h1 className="mt-3 text-2xl font-black">Hasil Akhir</h1>
                <p className="text-xs font-bold text-muted">
                  Room {code} · Level soal {room.targetLevel}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  +25 XP peserta · +40 XP untuk juara
                </p>
              </div>
            </section>

            <section className="card p-4 sm:p-5">
              <div className="space-y-2">
                {(room.leaderboard ?? []).map((row: LeaderboardRow) => (
                  <div
                    key={row.playerId}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border p-3",
                      row.isChampion
                        ? "border-gold/50 bg-gradient-to-r from-gold-soft/80 to-white"
                        : "border-slate-200 bg-white",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black",
                        row.isChampion ? "bg-gold text-white" : "bg-slate-100 text-muted",
                      )}
                    >
                      {row.isChampion ? <Crown className="h-5 w-5" /> : row.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-black">
                        {row.displayName}
                        {row.isChampion ? <Crown className="h-3.5 w-3.5 text-gold-shadow" /> : null}
                      </p>
                      <p className="text-[10px] font-semibold text-muted">
                        {row.correctCount}/{room.totalQuestions} benar · {row.firstBonusCount} bonus tercepat ·
                        Level {row.level}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-ink">{row.score}</p>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-muted">poin</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {room.review && room.review.length > 0 ? (
              <section className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowReview((value) => !value)}
                  className="flex w-full items-center justify-between gap-2 p-4 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-black">
                    <Medal className="h-4 w-4 text-toefl-shadow" /> Rekap &amp; Pembahasan {reviewItems.length} Soal
                  </span>
                  <ChevronDown
                    className={cn("h-4 w-4 text-muted transition", showReview && "rotate-180")}
                  />
                </button>
                {showReview ? (
                  <div className="border-t border-slate-100 p-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-brand-soft p-2.5 text-center">
                        <p className="text-lg font-black text-brand-shadow">{reviewCorrect}</p>
                        <p className="text-[10px] font-black uppercase tracking-wide text-brand-shadow">Benar</p>
                      </div>
                      <div className="rounded-xl bg-coral-soft p-2.5 text-center">
                        <p className="text-lg font-black text-coral-shadow">{reviewWrong}</p>
                        <p className="text-[10px] font-black uppercase tracking-wide text-coral-shadow">Salah</p>
                      </div>
                      <div className="rounded-xl bg-slate-100 p-2.5 text-center">
                        <p className="text-lg font-black text-muted">{reviewEmpty}</p>
                        <p className="text-[10px] font-black uppercase tracking-wide text-muted">Kosong</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {REVIEW_FILTERS.map((filter) => {
                        const count =
                          filter.key === "wrong"
                            ? reviewWrong
                            : filter.key === "empty"
                              ? reviewEmpty
                              : reviewItems.length;
                        return (
                          <button
                            key={filter.key}
                            type="button"
                            onClick={() => setReviewFilter(filter.key)}
                            className={cn(
                              "rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-wide transition",
                              reviewFilter === filter.key
                                ? "bg-ink text-white"
                                : "bg-slate-100 text-muted hover:bg-slate-200",
                            )}
                          >
                            {filter.label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 space-y-2">
                      {visibleReview.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 p-4 text-center text-xs font-bold text-muted">
                          Tidak ada soal pada filter ini.
                        </p>
                      ) : null}
                      {visibleReview.map((item) => (
                        <div key={`${item.id}-${item.index}`} className="rounded-2xl bg-slate-50 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-black leading-snug">
                              {item.index}. {item.prompt}
                            </p>
                            <span
                              className={cn(
                                "chip shrink-0 text-[10px]",
                                item.yourCorrect === true
                                  ? "bg-brand-soft text-brand-shadow"
                                  : item.yourCorrect === false
                                    ? "bg-coral-soft text-coral-shadow"
                                    : "bg-white text-muted ring-1 ring-slate-200",
                              )}
                            >
                              {item.yourCorrect === true
                                ? `Benar +${item.yourPoints}`
                                : item.yourCorrect === false
                                  ? "Salah"
                                  : "Kosong"}
                            </span>
                          </div>
                          <div className="mt-1.5 space-y-1">
                            {OPTION_KEYS.map((option) => {
                              const isCorrect = option === item.correctOption;
                              const isYours = option === item.yourSelectedOption;
                              return (
                                <div
                                  key={option}
                                  className={cn(
                                    "flex items-start gap-2 rounded-lg px-2 py-1.5 text-[11px] font-bold",
                                    isCorrect
                                      ? "bg-brand-soft text-brand-shadow"
                                      : isYours
                                        ? "bg-coral-soft text-coral-shadow"
                                        : "bg-white text-muted",
                                  )}
                                >
                                  <span className="font-black">{option}.</span>
                                  <span className="flex-1">{item.options[option]}</span>
                                  {isYours ? (
                                    <span className="shrink-0 text-[9px] font-black uppercase tracking-wide">
                                      {isCorrect ? "Jawabanmu" : "Jawabanmu · salah"}
                                    </span>
                                  ) : isCorrect ? (
                                    <span className="shrink-0 text-[9px] font-black uppercase tracking-wide">
                                      Benar
                                    </span>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                          <p
                            className={cn(
                              "mt-2 text-[11px] font-black",
                              item.yourCorrect === true
                                ? "text-brand-shadow"
                                : item.yourCorrect === false
                                  ? "text-coral-shadow"
                                  : "text-muted",
                            )}
                          >
                            {item.yourSelectedOption
                              ? `Jawabanmu: ${item.yourSelectedOption}. ${
                                  item.options[item.yourSelectedOption]
                                } — ${item.yourCorrect ? "benar" : "salah"}.`
                              : "Kamu tidak menjawab soal ini."}
                          </p>
                          <p className="mt-0.5 text-[11px] font-bold text-ink">
                            Jawaban benar:{" "}
                            <span className="font-black">
                              {item.correctOption}. {item.options[item.correctOption]}
                            </span>
                          </p>
                          <p className="mt-1.5 rounded-lg bg-white p-2 text-[11px] font-semibold leading-relaxed text-muted">
                            <span className="font-black text-ink">Kenapa? </span>
                            {item.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            ) : null}

            <Link href="/games" className="btn-3d btn-brand w-full">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Hub Arena
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title={confirm === "leave" ? "Keluar room?" : "Tutup room?"}>
        <p className="text-sm font-semibold leading-relaxed text-muted">
          {confirm === "leave"
            ? room?.status === "playing"
              ? "Kamu akan keluar dari arena. Jika pemain aktif tersisa kurang dari 2, game selesai otomatis dan skor pemain lain tetap dihitung."
              : "Kamu akan keluar dari lobby ini. Slotmu akan terbuka untuk pemain lain."
            : "Semua pemain akan dikeluarkan dan tidak ada skor yang disimpan. Lanjutkan?"}
        </p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setConfirm(null)} className="btn-3d btn-white flex-1">
            Batal
          </button>
          <button
            type="button"
            onClick={confirm === "leave" ? leaveRoom : closeRoom}
            disabled={busy}
            className="btn-3d btn-brand flex-1"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirm === "leave" ? "Keluar" : "Tutup Room"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
