"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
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
import {
  clearOutbox,
  enqueueAnswer,
  loadOutbox,
  removeOutboxAnswer,
  type PendingAnswer,
} from "@/lib/answer-outbox";
import { Modal } from "@/components/ui/Modal";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { cn } from "@/lib/cn";

const OPTION_KEYS: QuizOption[] = ["A", "B", "C", "D"];
const DEFAULT_POLL_MS = 800;
const FALLBACK_QUESTION_MS = 12_000;
const FALLBACK_SETTLE_MS = 8_000;
const ANSWER_RETRY_BASE_MS = 500;
const ANSWER_RETRY_MAX_MS = 5_000;
const PERMANENT_ANSWER_STATUSES = new Set([403, 404, 422]);
const PERMANENT_ANSWER_CODES = new Set([
  "ROOM_CLOSED",
  "GAME_FINISHED",
  "GAME_FINALIZED",
  "GAME_NOT_PLAYING",
  "FUTURE_QUESTION",
  "ANSWER_LOCKED",
  "INVALID_QUESTION_INDEX",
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
  const { playTap, playFanfare } = useSoundEffects(sfxEnabled);

  const [state, setState] = useState<GameStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAnswer[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<"close" | "leave" | null>(null);
  const [clock, setClock] = useState(() =>
    typeof performance !== "undefined" ? performance.now() : 0,
  );
  const [showReview, setShowReview] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");

  const offsetRef = useRef(0);
  const statusRef = useRef<string>("");
  const fatalRef = useRef(false);
  const finishedSoundRef = useRef(false);
  const pollMsRef = useRef(DEFAULT_POLL_MS);
  const refreshSeqRef = useRef(0);
  const readyRef = useRef(false);
  const pendingRef = useRef<PendingAnswer[]>([]);
  const flushInFlightRef = useRef(false);
  const flushQueuedRef = useRef(false);
  const retryTimerRef = useRef<number | undefined>(undefined);
  const retryDelayRef = useRef(ANSWER_RETRY_BASE_MS);
  const flushRef = useRef<() => Promise<void>>(async () => {});

  const applyPending = useCallback((next: PendingAnswer[]) => {
    pendingRef.current = next;
    setPending(next);
  }, []);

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
      const perfNow = typeof performance !== "undefined" ? performance.now() : Date.now();
      offsetRef.current = new Date(data.room.serverNow).getTime() - perfNow;
      setClock(perfNow);
      statusRef.current = data.room.status;
      pollMsRef.current = data.room.rules?.pollMs ?? DEFAULT_POLL_MS;
      setError(null);
    } catch {
      if (seq === refreshSeqRef.current) setError("Tidak dapat terhubung ke server.");
    } finally {
      if (seq === refreshSeqRef.current) setLoading(false);
    }
  }, [code, router]);

  const flushOutbox = useCallback(async () => {
    if (flushInFlightRef.current) {
      flushQueuedRef.current = true;
      return;
    }
    if (pendingRef.current.length === 0) return;
    flushInFlightRef.current = true;
    let changed = false;
    let transientFailure = false;

    try {
      do {
        flushQueuedRef.current = false;
        const items = [...pendingRef.current];
        for (const item of items) {
          if (!pendingRef.current.some((entry) => entry.questionIndex === item.questionIndex)) {
            continue;
          }
          let response: Response;
          try {
            response = await fetch(`/api/games/rooms/${code}/answer`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ option: item.option, questionIndex: item.questionIndex }),
            });
          } catch {
            transientFailure = true;
            break;
          }
          const data = await response.json().catch(() => ({}));
          if (response.status === 401) {
            router.push("/login");
            fatalRef.current = true;
            return;
          }
          if (response.ok) {
            applyPending(removeOutboxAnswer(code, item.questionIndex));
            changed = true;
            retryDelayRef.current = ANSWER_RETRY_BASE_MS;
            continue;
          }
          const errorCode = typeof data?.code === "string" ? data.code : undefined;
          const permanent =
            PERMANENT_ANSWER_STATUSES.has(response.status) ||
            (response.status === 409 &&
              (errorCode === undefined || PERMANENT_ANSWER_CODES.has(errorCode)));
          if (permanent) {
            // Terminal for this answer; the state refresh below reconciles the UI.
            applyPending(removeOutboxAnswer(code, item.questionIndex));
            changed = true;
            continue;
          }
          // 429 / 5xx / unknown conflict: keep the answer and retry later.
          transientFailure = true;
          break;
        }
      } while (flushQueuedRef.current && pendingRef.current.length > 0 && !transientFailure);
    } finally {
      flushInFlightRef.current = false;
      if (pendingRef.current.length === 0 && retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = undefined;
        retryDelayRef.current = ANSWER_RETRY_BASE_MS;
      }
      if (changed) {
        await refresh();
      }
      if (!fatalRef.current && pendingRef.current.length > 0) {
        if (!retryTimerRef.current) {
          const delay = retryDelayRef.current;
          retryDelayRef.current = Math.min(ANSWER_RETRY_MAX_MS, Math.round(delay * 1.8));
          retryTimerRef.current = window.setTimeout(() => {
            retryTimerRef.current = undefined;
            void flushRef.current();
          }, delay + Math.floor(Math.random() * 200));
        }
      }
    }
  }, [applyPending, code, refresh, router]);
  flushRef.current = flushOutbox;

  useEffect(() => {
    const items = loadOutbox(code);
    pendingRef.current = items;
    setPending(items);
  }, [code]);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const loop = async () => {
      if (pendingRef.current.length > 0) await flushRef.current();
      if (cancelled || fatalRef.current) return;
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
    const resync = () => {
      void (async () => {
        if (pendingRef.current.length > 0) await flushRef.current();
        if (!fatalRef.current) await refresh();
      })();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") resync();
    };
    window.addEventListener("online", resync);
    window.addEventListener("focus", resync);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("online", resync);
      window.removeEventListener("focus", resync);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  useEffect(
    () => () => {
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!state || state.room.status !== "playing") return;
    const interval = window.setInterval(
      () => setClock(typeof performance !== "undefined" ? performance.now() : Date.now()),
      250,
    );
    return () => window.clearInterval(interval);
  }, [state]);

  useEffect(() => {
    if (state?.room.status === "closed") {
      clearOutbox(code);
      applyPending([]);
    }
  }, [state?.room.status, code, applyPending]);

  useEffect(() => {
    if (state?.room.status === "finished" && pendingRef.current.length > 0) {
      void flushRef.current();
    }
  }, [state?.room.status]);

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
  const isQuestionPhase = room?.status === "playing" && room.phase === "question";
  const isSettling = room?.status === "playing" && room.phase === "settling";
  const questionMs = room?.rules.questionMs ?? FALLBACK_QUESTION_MS;
  const settleMs = room?.rules.settleMs ?? FALLBACK_SETTLE_MS;
  const remaining =
    room?.status === "playing"
      ? remainingMs(room.phaseEndsAt, now)
      : 0;
  const totalForPhase = isSettling ? settleMs : questionMs;
  const progress = Math.min(100, Math.max(0, (remaining / totalForPhase) * 100));
  const seconds = Math.ceil(remaining / 1000);
  const questionSeconds = Math.round(questionMs / 1000);
  const currentIndex = room?.currentQuestionIndex ?? 0;
  const pendingCurrent = pending.find((item) => item.questionIndex === currentIndex) ?? null;
  const selectedOption = pendingCurrent?.option ?? room?.you.selectedOption ?? null;
  const answered = Boolean(pendingCurrent) || Boolean(room?.you.hasAnswered);
  const timeUp = Boolean(room) && isQuestionPhase && remaining <= 0;
  const pendingOtherCount = pending.filter((item) => item.questionIndex !== currentIndex).length;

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
      clearOutbox(code);
      router.push("/games");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal keluar dari room.");
      setBusy(false);
    }
  };

  const answer = (option: QuizOption) => {
    if (
      !room ||
      room.status !== "playing" ||
      room.phase !== "question" ||
      !room.question ||
      selectedOption !== null ||
      room.you.hasAnswered ||
      pendingRef.current.some((item) => item.questionIndex === room.currentQuestionIndex) ||
      remaining <= 0
    ) {
      return;
    }
    const questionIndex = room.currentQuestionIndex;
    // Persist locally before any network call: the selection is locked and will
    // be retried until the server acknowledges it or the game is finalized.
    applyPending(
      enqueueAnswer(code, {
        questionIndex,
        option,
        questionId: room.question.id,
      }),
    );
    playTap();
    void flushRef.current();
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
            <section className="card relative overflow-hidden border-toefl/25 p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-toefl-soft blur-3xl" />
              <p className="relative text-[10px] font-bold uppercase tracking-[0.2em] text-toefl-shadow">Room Code</p>
              <p className="relative mt-1 font-mono text-5xl font-semibold tracking-[0.22em] text-ink sm:text-6xl">{code}</p>
              <button
                type="button"
                onClick={copyCode}
                className="btn-3d btn-toefl relative mt-4"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Tersalin" : "Copy Kode"}
              </button>
              <div className="relative mt-6 rounded-xl border border-toefl/20 bg-toefl-soft p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-toefl-shadow">
                  <Sparkles className="h-3.5 w-3.5" /> Estimasi Level Soal
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">{room.targetLevel}</p>
                <p className="text-[11px] font-medium text-muted">
                  Dihitung dari level tengah seluruh pemain di room.
                </p>
              </div>
              <p className="relative mt-4 text-[11px] font-medium leading-[1.6] text-muted">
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
                <div className="rounded-2xl border border-gold/50 bg-gold-soft p-3.5 text-gold-shadow">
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
                  {isSettling
                    ? "Menyinkronkan Jawaban"
                    : `Soal ${currentIndex + 1}/${room.totalQuestions}`}
                </span>
                <span
                  className={cn(
                    "chip font-mono",
                    isSettling
                      ? "bg-gold-soft text-gold-shadow"
                      : progress > 50
                        ? "bg-toefl-soft text-toefl-shadow"
                        : "bg-coral-soft text-coral-shadow",
                  )}
                >
                  {isSettling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Timer className="h-3.5 w-3.5" />}
                  {isSettling ? `Finalisasi ${seconds} dtk` : `${seconds} dtk`}
                </span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-locked">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-200",
                    isSettling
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
              {isQuestionPhase ? (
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
              ) : null}
            </div>

            {isQuestionPhase && room.question ? (
              <motion.section
                key={currentIndex}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18 }}
                className="card p-5 sm:p-6"
              >
                <p className="text-lg font-black leading-snug sm:text-xl">{room.question.prompt}</p>

                <div className="mt-4 space-y-2">
                  {OPTION_KEYS.map((option) => {
                    const value = room.question?.options[option] ?? "";
                    const isSelected = selectedOption === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => answer(option)}
                        disabled={timeUp || answered}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border-[1.5px] bg-white p-3.5 text-left text-sm font-medium leading-snug transition sm:text-base",
                          isSelected && "border-toefl bg-toefl-soft",
                          !isSelected &&
                            !answered &&
                            "border-border hover:border-toefl/50 hover:bg-toefl-soft/30",
                          answered && !isSelected && "border-border opacity-50",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                            isSelected ? "bg-toefl text-white dark:text-[#0F141E]" : "bg-canvas text-muted",
                          )}
                        >
                          {option}
                        </span>
                        <span className="flex-1">{value}</span>
                        {isSelected ? (
                          <Lock className="h-4 w-4 shrink-0 text-toefl-shadow" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {pendingCurrent ? (
                  <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-xl bg-toefl-soft p-3 text-center text-xs font-bold text-toefl-shadow">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Jawaban tersimpan di perangkat.</span>
                    <span>Mengirim ke server...</span>
                  </p>
                ) : answered ? (
                  <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-xl bg-slate-50 p-3 text-center text-xs font-bold text-muted">
                    <Lock className="h-3.5 w-3.5 text-toefl-shadow" />
                    <span>Jawaban terkunci.</span>
                    <span>Menunggu soal berikutnya...</span>
                  </p>
                ) : null}

                {timeUp && !answered ? (
                  <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs font-bold text-muted">
                    <Timer className="h-3.5 w-3.5 text-coral-shadow" />
                    Waktu habis. Menunggu soal berikutnya...
                  </p>
                ) : null}

                {pendingOtherCount > 0 ? (
                  <p className="mt-2 text-center text-[10px] font-bold text-muted">
                    Menyinkronkan {pendingOtherCount} jawaban sebelumnya...
                  </p>
                ) : null}
              </motion.section>
            ) : null}

            {isSettling ? (
              <section className="card p-6 text-center sm:p-8">
                <Loader2 className="mx-auto h-7 w-7 animate-spin text-toefl-shadow" />
                <h2 className="mt-3 text-lg font-black">Semua soal selesai</h2>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
                  Menyinkronkan jawaban dan menghitung hasil...
                  {pending.length > 0
                    ? ` ${pending.length} jawaban masih dikirim ke server.`
                    : " Hasil akan tampil sebentar lagi."}
                </p>
              </section>
            ) : null}

            <p className="text-center text-[10px] font-bold uppercase tracking-wider text-muted">
              Jawaban benar/salah, skor, dan pembahasan tampil setelah game selesai.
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
                        ? "border-gold/50 bg-gold-soft"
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
              ? "Kamu akan keluar dari arena. Jawaban yang sudah tersimpan tetap dihitung dan game berlanjut sesuai jadwal untuk pemain lain."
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
