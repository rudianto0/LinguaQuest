"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Crown,
  Gamepad2,
  Loader2,
  LogIn,
  Plus,
  Swords,
  Timer,
  Trophy,
  Users,
} from "lucide-react";
import type { RecentMatch } from "@/lib/minigame-types";
import { formatDateId } from "@/lib/datetime";
import { cn } from "@/lib/cn";

const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

export function GameHub({
  matches,
  rules,
}: {
  matches: RecentMatch[];
  rules: { minPlayers: number; maxPlayers: number; totalQuestions: number; questionMs: number };
}) {
  const router = useRouter();
  const questionSeconds = Math.round(rules.questionMs / 1000);
  const [code, setCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalized = code.trim().toUpperCase();
  const codeValid = CODE_PATTERN.test(normalized);

  const handleError = (data: { error?: string; redirectTo?: string }) => {
    if (data.redirectTo && data.redirectTo !== "/games") {
      router.push(data.redirectTo);
      return;
    }
    setError(data.error ?? "Terjadi kesalahan. Coba lagi.");
  };

  const createRoom = async () => {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/games/rooms", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        handleError(data);
        return;
      }
      router.push(`/games/${data.roomCode}`);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setCreating(false);
    }
  };

  const joinRoom = async () => {
    if (!codeValid) {
      setError("Kode room terdiri dari 6 huruf/angka.");
      return;
    }
    setJoining(true);
    setError(null);
    try {
      const response = await fetch(`/api/games/rooms/${normalized}/join`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        handleError(data);
        return;
      }
      router.push(`/games/${normalized}`);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-toefl-soft blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-coral-soft blur-2xl" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-toefl-shadow">
            <Swords className="h-4 w-4" /> Quest Arena
          </p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            Adu cepat jawab soal,
            <br className="hidden sm:block" /> rebut mahkota room.
          </h1>
          <p className="mt-2 max-w-xl text-sm font-semibold leading-relaxed text-muted">
            Main bareng {rules.minPlayers}–{rules.maxPlayers} orang. {rules.totalQuestions} soal acak sesuai level
            tengah room, {questionSeconds} detik per soal, dan bonus +1 untuk jawaban benar tercepat. Jawaban
            terkunci setelah dipilih.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip bg-white text-toefl-shadow ring-1 ring-toefl/20">
              <Users className="h-3.5 w-3.5" /> {rules.minPlayers}–{rules.maxPlayers} pemain
            </span>
            <span className="chip bg-white text-toefl-shadow ring-1 ring-toefl/20">
              <Gamepad2 className="h-3.5 w-3.5" /> {rules.totalQuestions} soal
            </span>
            <span className="chip bg-white text-coral-shadow ring-1 ring-coral/20">
              <Timer className="h-3.5 w-3.5" /> {questionSeconds} detik
            </span>
            <span className="chip bg-white text-[#8a6a00] ring-1 ring-gold/30">
              <Trophy className="h-3.5 w-3.5" /> +11 poin tercepat
            </span>
          </div>
        </div>
      </section>

      {error ? (
        <p className="rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-bold text-coral-shadow">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl bg-gradient-to-br from-toefl to-[#4f46e5] p-6 text-white shadow-[0_10px_30px_-16px_rgba(79,70,229,0.9)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Plus className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-2xl font-black">Buat Room Baru</h2>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-white/80">
            Jadi host, dapatkan kode 6 karakter, lalu undang temanmu masuk lobby.
          </p>
          <button
            type="button"
            onClick={createRoom}
            disabled={creating}
            className="btn-3d mt-5 w-full bg-white text-toefl-shadow !border-b-[#d9d7fb] hover:bg-white/95"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gamepad2 className="h-4 w-4" />}
            {creating ? "Membuat room..." : "Create Room"}
          </button>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card p-6"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral-shadow">
            <LogIn className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-2xl font-black">Gabung Room</h2>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-muted">
            Masukkan kode room dari host. Kode tidak peka huruf besar/kecil.
          </p>
          <label className="mt-4 block text-[10px] font-black uppercase tracking-wider text-muted" htmlFor="room-code">
            Kode Room
          </label>
          <input
            id="room-code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") void joinRoom();
            }}
            placeholder="K7M2QX"
            autoComplete="off"
            autoCapitalize="characters"
            className={cn(
              "input-field mt-1 text-center text-2xl font-black tracking-[0.3em] uppercase",
              code.length > 0 && !codeValid && "border-coral/60",
            )}
          />
          <button
            type="button"
            onClick={joinRoom}
            disabled={joining || !codeValid}
            className="btn-3d btn-brand mt-4 w-full"
          >
            {joining ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {joining ? "Mencari room..." : "Gabung"}
          </button>
        </motion.section>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted">
            <Trophy className="h-4 w-4 text-gold-shadow" /> 5 Pertandingan Terakhir
          </h2>
          <span className="text-[10px] font-bold text-muted">{matches.length} hasil</span>
        </div>

        {matches.length === 0 ? (
          <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs font-semibold text-muted">
            Belum ada pertandingan. Buat room pertamamu dan tantang temanmu!
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {matches.map((match) => (
              <Link
                key={match.roomCode + match.finishedAt}
                href={`/games/${match.roomCode}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:border-toefl/40 hover:bg-toefl-soft/30"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black",
                    match.rank === 1
                      ? "bg-gold-soft text-[#8a6a00]"
                      : "bg-slate-100 text-muted",
                  )}
                >
                  {match.rank === 1 ? <Crown className="h-5 w-5" /> : `#${match.rank}`}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black">
                    Room {match.roomCode} · {match.targetLevel}
                  </p>
                  <p className="text-[10px] font-semibold text-muted">
                    {formatDateId(match.finishedAt)} · {match.playerCount} pemain
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-ink">{match.score} poin</p>
                  <p className="text-[10px] font-semibold text-muted">
                    {match.correctCount}/{rules.totalQuestions} benar · {match.firstBonusCount} bonus
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
