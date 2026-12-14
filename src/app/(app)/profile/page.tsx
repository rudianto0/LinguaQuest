import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CalendarDays, Flame, GraduationCap, Star, Trophy, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMistakeStats, getProgressSnapshot } from "@/lib/progress";
import { formatDateId } from "@/lib/datetime";
import { LEVEL_LABELS, type LevelCode } from "@/lib/level-guard";
import { ProfileClient } from "@/components/profile/ProfileClient";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ forceChange?: string }>;
}) {
  const user = await requireUser();
  const [snapshot, mistakes, params] = await Promise.all([
    getProgressSnapshot(user.id),
    getMistakeStats(user.id),
    searchParams,
  ]);

  const totalLessons = snapshot.completedLessonIds.size;
  const totalUnits = snapshot.passedUnitIds.size;
  const level = user.currentLevel as LevelCode;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a9de0] via-[#1CB0F6] to-[#58CC02] p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-black backdrop-blur-sm">
            {user.displayName.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/70">
              {user.role === "admin" ? "Administrator" : "Student"}
            </p>
            <h1 className="truncate text-2xl font-black">{user.displayName}</h1>
            <p className="text-sm font-semibold text-white/80">@{user.username}</p>
          </div>
          <span className="chip bg-white/20 text-white">
            <GraduationCap className="h-3.5 w-3.5" /> {level} · {LEVEL_LABELS[level]}
          </span>
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { icon: Zap, label: "Total XP", value: user.totalXp },
            { icon: Flame, label: "Streak", value: `${user.currentStreak} hari` },
            { icon: Trophy, label: "Unit lulus", value: totalUnits },
            { icon: Star, label: "Lesson selesai", value: totalLessons },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
              <p className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-white/75">
                <stat.icon className="h-3 w-3" /> {stat.label}
              </p>
              <p className="mt-0.5 text-lg font-black">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="card p-3.5">
          <p className="text-[9px] font-black uppercase tracking-wider text-muted">Level awal (placement)</p>
          <p className="mt-1 text-lg font-black">{user.placedLevel ?? "–"}</p>
        </div>
        <div className="card p-3.5">
          <p className="text-[9px] font-black uppercase tracking-wider text-muted">Level maksimum</p>
          <p className="mt-1 text-lg font-black">{user.maxUnlockedLevel}</p>
        </div>
        <div className="card p-3.5">
          <p className="text-[9px] font-black uppercase tracking-wider text-muted">Mistake Bank aktif</p>
          <p className="mt-1 flex items-center gap-2 text-lg font-black">
            {mistakes.active}
            <Link href="/review" className="text-[10px] font-black text-sky-shadow hover:underline">
              Review
            </Link>
          </p>
        </div>
        <div className="card p-3.5">
          <p className="text-[9px] font-black uppercase tracking-wider text-muted">Streak freeze</p>
          <p className="mt-1 text-lg font-black">{user.streakFreezes} tersedia</p>
          <p className="text-[10px] font-semibold text-muted">Terpanjang {user.longestStreak} hari</p>
        </div>
      </div>

      <section className="card p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-sm font-black">
          <BadgeCheck className="h-4 w-4 text-gold-shadow" /> Lencana & pencapaian
        </h2>
        {snapshot.badges.length === 0 ? (
          <p className="mt-2 text-xs font-semibold text-muted">
            Belum ada lencana. Lulus Unit Mastery Exam untuk mendapatkan lencana unit pertamamu.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {snapshot.badges.map((badge) => (
              <div key={badge.badgeCode} className="flex items-center gap-3 rounded-xl border border-gold/30 bg-gold-soft/60 p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-[#4a3800]">
                  <Trophy className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-black">{badge.title}</p>
                  <p className="text-[10px] font-semibold text-[#8a6a00]">
                    <CalendarDays className="mr-1 inline h-3 w-3" />
                    {formatDateId(badge.earnedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ProfileClient
        initialGoal={user.dailyGoalXp}
        initialAccent={user.preferredAccent}
        initialSfx={user.sfxEnabled}
        mustChangePassword={user.mustChangePassword}
        forceChange={params.forceChange === "1"}
      />

      <p className="pb-2 text-center text-[10px] font-semibold text-muted">
        Akun dibuat {formatDateId(user.createdAt)} · Terakhir aktif {formatDateId(user.lastActiveDate)}
      </p>
    </div>
  );
}
