import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  Lock,
  PlayCircle,
  RotateCcw,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import type { LessonData } from "@/lib/curriculum/types";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { LEVEL_LABELS, LEVEL_ORDER, LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import {
  buildLevelPath,
  getMistakeStats,
  getProgressSnapshot,
  getRecentActivity,
  getTodayActivity,
  pickActiveUnit,
  type UnitPathState,
} from "@/lib/progress";
import { formatShortDay } from "@/lib/datetime";
import { cn } from "@/lib/cn";
import { CURRICULA } from "@/lib/curriculum";

export const metadata = { title: "Belajar" };

const FOCUS_META: Record<
  LessonData["focus"],
  { label: string; icon: typeof BookOpen }
> = {
  vocab: { label: "Vocab", icon: BookMarked },
  listening: { label: "Listening", icon: Headphones },
  reading: { label: "Reading", icon: BookOpen },
  mixed: { label: "Mixed", icon: Layers },
};

function shortLessonTitle(title: string): string {
  return title.split("—").pop()?.trim() ?? title;
}

function DailyGoalRing({
  xp,
  goal,
  size = 64,
}: {
  xp: number;
  goal: number;
  size?: number;
}) {
  const percent = Math.min(100, Math.round((xp / Math.max(1, goal)) * 100));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--color-locked)" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={percent >= 100 ? "var(--color-success)" : "var(--color-brand)"}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-xs font-bold text-ink">
        {percent}%
      </span>
    </div>
  );
}

function DailyGoalCard({ xp, goal }: { xp: number; goal: number }) {
  const percent = Math.min(100, Math.round((xp / Math.max(1, goal)) * 100));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="card flex items-center gap-4 p-4">
      <div className="relative h-20 w-20 shrink-0">
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--color-locked)" strokeWidth="8" />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={percent >= 100 ? "var(--color-success)" : "var(--color-brand)"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold">{percent}%</span>
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
          <Target className="h-3.5 w-3.5" /> Daily goal
        </p>
        <p className="mt-0.5 font-display text-xl font-bold">
          {xp} <span className="font-sans text-sm font-medium text-muted">/ {goal} XP</span>
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-muted">
          {percent >= 100 ? "Target hari ini tercapai. Mantap!" : "Selesaikan satu lesson untuk menambah XP."}
        </p>
      </div>
    </div>
  );
}

function StreakCalendar({ days }: { days: Array<{ date: string; xpEarned: number; goalMet: boolean }> }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
          <Flame className="h-3.5 w-3.5 text-gold" /> Aktivitas 7 hari
        </p>
        <span className="text-[10px] font-semibold text-muted">XP</span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {days.map((day) => (
          <div key={day.date} className="flex flex-col items-center gap-1">
            <span className="text-[9px] font-bold uppercase text-muted">{formatShortDay(day.date)}</span>
            <span
              className={cn(
                "flex h-8 w-full items-center justify-center rounded-lg font-mono text-[9px] font-medium",
                day.goalMet
                  ? "bg-success text-white"
                  : day.xpEarned > 0
                    ? "bg-brand-soft text-brand"
                    : "bg-canvas text-locked-text",
              )}
              title={`${day.date}: ${day.xpEarned} XP`}
            >
              {day.xpEarned > 0 ? day.xpEarned : "–"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function UnitPath({
  state,
  snapshot,
}: {
  state: UnitPathState;
  snapshot: Awaited<ReturnType<typeof getProgressSnapshot>>;
}) {
  const unit = state.unit;
  const activeLessonId =
    unit.lessons.find((lesson) => !snapshot.completedLessonIds.has(lesson.id))?.id ?? null;
  const lessonPercent =
    state.lessonsTotal > 0 ? Math.round((state.lessonsCompleted / state.lessonsTotal) * 100) : 0;
  const unitPercent = state.examPassed ? 100 : lessonPercent;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border bg-surface transition",
        state.locked ? "border-border opacity-75" : "border-border shadow-sm",
        state.status === "in_progress" && "border-brand/30",
        state.status === "completed" && "border-success/30",
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                state.locked ? "bg-locked text-locked-text" : "bg-brand-soft text-brand",
              )}
              aria-hidden
            >
              {state.locked ? <Lock className="h-4 w-4" /> : String(unit.order).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="chip bg-brand-soft font-mono text-[9px] text-brand">
                  UNIT {String(unit.order).padStart(2, "0")}
                </span>
                <h2 className="font-display text-base font-bold leading-snug text-ink sm:text-lg">{unit.title}</h2>
                {unit.isLevelCapstone ? (
                  <span className="chip bg-gold-soft text-[9px] text-gold-shadow">
                    <Trophy className="h-3 w-3" /> Capstone
                  </span>
                ) : null}
                {state.status === "completed" ? (
                  <span className="chip bg-success-soft text-[9px] text-success">
                    <CheckCircle2 className="h-3 w-3" /> Lulus
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs font-medium leading-[1.6] text-muted">{unit.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {unit.grammarFocus.slice(0, 3).map((focus) => (
                  <span key={focus} className="chip bg-canvas text-[9px] text-muted">
                    {focus}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {!state.locked ? (
            <span className="chip bg-canvas font-mono text-[10px] text-muted">
              {state.lessonsCompleted}/{state.lessonsTotal} lesson
            </span>
          ) : null}
        </div>

        {!state.locked ? (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-soft">
            <div
              className={cn("h-full rounded-full transition-all", state.examPassed ? "bg-success" : "bg-brand")}
              style={{ width: `${unitPercent}%` }}
            />
          </div>
        ) : null}

        {state.locked ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-2.5 text-xs font-medium text-muted">
            <Lock className="h-4 w-4 text-locked-text" /> Lulus Unit Mastery Exam unit sebelumnya untuk membuka unit ini.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {unit.lessons.map((lesson, lessonIndex) => {
                const done = snapshot.completedLessonIds.has(lesson.id);
                const isActive = !done && lesson.id === activeLessonId;
                const score = snapshot.lessonScores.get(lesson.id)?.bestScore;
                const meta = FOCUS_META[lesson.focus] ?? FOCUS_META.mixed;
                return (
                  <Link
                    key={lesson.id}
                    href={`/lesson/${lesson.id}`}
                    className={cn(
                      "group flex flex-col gap-2 rounded-xl border p-3 transition",
                      done
                        ? "border-success/25 bg-success-soft/50 hover:border-success/40"
                        : isActive
                          ? "border-brand/40 bg-brand-soft ring-1 ring-brand/15"
                          : "border-border bg-surface hover:border-brand/30 hover:bg-brand-soft/30",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg",
                          done
                            ? "bg-success-soft text-success"
                            : isActive
                              ? "bg-brand text-white dark:text-[#0F141E]"
                              : "bg-canvas text-muted",
                        )}
                      >
                        <meta.icon className="h-4 w-4" />
                      </span>
                      <span
                        className={cn(
                          "chip text-[9px]",
                          done
                            ? "bg-success-soft text-success"
                            : isActive
                              ? "bg-brand text-white dark:text-[#0F141E]"
                              : "bg-canvas text-muted",
                        )}
                      >
                        {done ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Selesai
                          </>
                        ) : isActive ? (
                          "Aktif"
                        ) : (
                          "Tersedia"
                        )}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-muted">{meta.label}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-ink sm:text-sm">
                        {lessonIndex + 1}. {shortLessonTitle(lesson.title)}
                      </p>
                    </div>
                    <p className="mt-auto flex flex-wrap items-center gap-1 text-[10px] font-medium text-muted">
                      <Clock className="h-3 w-3" />
                      {lesson.estimatedMinutes} mnt · +{lesson.xpReward} XP
                      {score !== undefined ? ` · ${score}%` : ""}
                    </p>
                  </Link>
                );
              })}
            </div>

            {state.examPassed ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-success/25 bg-success-soft px-3 py-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-success text-white dark:text-[#0F141E]">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-success">Unit Mastery Exam lulus</p>
                  <p className="text-[10px] font-medium text-success">
                    Skor terbaik {state.bestExamScore ?? 0}%
                  </p>
                </div>
                <Link
                  href={`/exam/${unit.id}`}
                  className="btn-3d btn-white !min-h-8 !px-3 !py-1.5 !text-[10px]"
                >
                  Ulangi
                </Link>
              </div>
            ) : state.examUnlocked ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/30 bg-brand-soft px-3 py-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white dark:text-[#0F141E]">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-ink">
                    Unit Mastery Exam {unit.isLevelCapstone ? "(Capstone)" : ""}
                  </p>
                  <p className="text-[10px] font-medium text-muted">Min. 80% · 10 soal acak · +50 XP</p>
                </div>
                <Link
                  href={`/exam/${unit.id}`}
                  className="btn-3d btn-brand !min-h-9 !px-3.5 !py-1.5 !text-[11px]"
                >
                  Mulai Ujian Unit <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-2.5 text-[11px] font-medium text-muted">
                <Lock className="h-3.5 w-3.5 text-locked-text" />
                Selesaikan semua lesson untuk membuka Unit Mastery Exam. Min. 80%.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default async function LearnPage() {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const currentLevel = user.currentLevel as LevelCode;
  const maxLevel = user.maxUnlockedLevel as LevelCode;
  const snapshot = await getProgressSnapshot(user.id);
  const path = buildLevelPath(currentLevel, maxLevel, snapshot);
  const active = pickActiveUnit(path);
  const [activity, mistakes, today] = await Promise.all([
    getRecentActivity(user.id, 7),
    getMistakeStats(user.id),
    getTodayActivity(user.id),
  ]);

  const nextLesson =
    active && !active.examPassed
      ? active.unit.lessons.find((lesson) => !snapshot.completedLessonIds.has(lesson.id)) ?? null
      : null;
  const ctaHref = nextLesson ? `/lesson/${nextLesson.id}` : active ? `/exam/${active.unit.id}` : "/review";
  const ctaLabel = nextLesson
    ? "Lanjutkan Lesson"
    : active?.examPassed
      ? "Ulangi Unit Exam"
      : "Siapkan Ujian Unit";

  const c2Complete =
    currentLevel === "C2" && path.completedUnits === path.totalUnits && path.totalUnits > 0;
  const todayXp = today?.xpEarned ?? 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-5">
        <section className="card relative overflow-hidden p-5 sm:p-6">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-brand-soft/70 to-transparent" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                Halo, {user.displayName.split(" ")[0]}!
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
                {c2Complete
                  ? "Kamu sudah menaklukkan seluruh CEFR. Luar biasa!"
                  : `Level ${currentLevel} · ${LEVEL_LABELS[currentLevel]}`}
              </h1>
              <p className="mt-2 max-w-xl text-sm font-medium leading-[1.6] text-muted">
                {active
                  ? `Unit aktif: ${active.unit.title}. ${path.completedUnits}/${path.totalUnits} unit di level ini sudah lulus.`
                  : "Semua unit di level ini sudah selesai. Gunakan level switcher untuk review atau lanjut ke level berikutnya."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href={ctaHref} className="btn-3d btn-brand !min-h-11 !px-4">
                  <PlayCircle className="h-4 w-4" /> {ctaLabel}
                </Link>
                <span className="chip bg-gold-soft text-gold-shadow">
                  <Flame className="h-3.5 w-3.5 fill-gold text-gold-shadow" /> {user.currentStreak} hari
                </span>
                <span className="chip bg-canvas text-muted">
                  <Zap className="h-3.5 w-3.5" /> {user.totalXp} XP total
                </span>
              </div>
              {nextLesson ? (
                <p className="mt-2 text-xs font-medium text-muted">
                  Berikutnya: <span className="font-semibold text-ink">{shortLessonTitle(nextLesson.title)}</span>
                </p>
              ) : null}
              <div className="mt-4 max-w-sm">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted">
                  <span>Progres level</span>
                  <span className="font-mono">
                    {path.completedUnits}/{path.totalUnits} unit
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-soft">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${path.percent}%` }} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface/80 p-3 backdrop-blur-sm sm:flex-col sm:items-center sm:gap-2">
              <DailyGoalRing xp={todayXp} goal={user.dailyGoalXp} />
              <div className="sm:text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Daily Goal</p>
                <p className="font-display text-sm font-bold text-ink">
                  {todayXp} <span className="font-sans text-[11px] font-medium text-muted">/ {user.dailyGoalXp} XP</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-gold-shadow sm:justify-center">
                  <Flame className="h-3 w-3 fill-gold text-gold" /> Streak {user.currentStreak} hari
                </p>
              </div>
            </div>
          </div>
        </section>

        {c2Complete ? (
          <section className="card flex items-center gap-4 border-gold/40 bg-gold-soft p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-[#0F141E]">
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">Badge CEFR C2 Master terbuka</p>
              <p className="text-xs font-medium text-gold-shadow">
                Teruskan dengan TOEFL ITP full simulation untuk mengukur kemampuanmu.
              </p>
            </div>
          </section>
        ) : null}

        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted">
            <BookOpen className="h-4 w-4" /> Jalur belajar {currentLevel}
          </h2>
          <span className="font-mono text-[10px] font-medium text-muted">
            {CURRICULA[currentLevel].units.length} unit
          </span>
        </div>

        <div className="space-y-4">
          {path.units.map((state) => (
            <UnitPath key={state.unit.id} state={state} snapshot={snapshot} />
          ))}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <DailyGoalCard xp={todayXp} goal={user.dailyGoalXp} />
        <StreakCalendar days={activity} />

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
              <RotateCcw className="h-3.5 w-3.5" /> Mistake Bank
            </p>
            <span className="chip bg-coral-soft text-[9px] text-coral-shadow">{mistakes.active} aktif</span>
          </div>
          <p className="mt-2 text-sm font-medium leading-[1.6] text-muted">
            {mistakes.active > 0
              ? `${mistakes.active} soal menunggu diulang. Jawab benar 2 kali berturut-turut untuk menguasainya.`
              : "Belum ada soal salah. Terus pertahankan akurasimu!"}
          </p>
          <Link href="/review" className="btn-3d btn-white mt-3 w-full !min-h-10 !text-[11px]">
            Buka Review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
            <Star className="h-3.5 w-3.5 text-gold" /> Level overview
          </p>
          <div className="mt-2.5 space-y-1">
            {LEVEL_ORDER.map((level) => {
              const locked = LEVEL_RANK[level] > LEVEL_RANK[maxLevel];
              const isCurrent = level === currentLevel;
              const units = CURRICULA[level].units.length;
              return (
                <div
                  key={level}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2 py-1.5 text-xs",
                    isCurrent ? "bg-brand-soft font-bold text-brand" : "text-muted",
                  )}
                >
                  <span className="flex items-center gap-2">
                    {locked ? <Lock className="h-3 w-3" /> : <span className="font-mono font-bold">{level}</span>}
                    <span>{LEVEL_LABELS[level]}</span>
                  </span>
                  <span className="text-[10px] font-medium">{locked ? "terkunci" : `${units} unit`}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="bg-toefl-soft p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-toefl-shadow">
              <Headphones className="h-3.5 w-3.5" /> Simulasi TOEFL ITP
            </p>
            <p className="mt-1.5 text-sm font-bold text-ink">Ukur kemampuanmu di skala 310–677.</p>
            <Link href="/toefl" className="btn-3d btn-white mt-3 w-full !min-h-10 !text-[11px]">
              Buka TOEFL <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
