import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Flame,
  GraduationCap,
  Headphones,
  Lock,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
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

function DailyGoalCard({ xp, goal }: { xp: number; goal: number }) {
  const percent = Math.min(100, Math.round((xp / Math.max(1, goal)) * 100));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="card flex items-center gap-4 p-4">
      <div className="relative h-20 w-20 shrink-0">
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={percent >= 100 ? "#58CC02" : "#1CB0F6"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-black">{percent}%</span>
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
          <Target className="h-3.5 w-3.5" /> Daily goal
        </p>
        <p className="mt-0.5 text-xl font-black">
          {xp} <span className="text-sm text-muted">/ {goal} XP</span>
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-muted">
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
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
          <Flame className="h-3.5 w-3.5 text-gold-shadow" /> Aktivitas 7 hari
        </p>
        <span className="text-[10px] font-bold text-muted">XP</span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {days.map((day) => (
          <div key={day.date} className="flex flex-col items-center gap-1">
            <span className="text-[9px] font-black uppercase text-muted">{formatShortDay(day.date)}</span>
            <span
              className={cn(
                "flex h-8 w-full items-center justify-center rounded-lg text-[9px] font-black",
                day.goalMet
                  ? "bg-brand text-white"
                  : day.xpEarned > 0
                    ? "bg-brand-soft text-brand-shadow"
                    : "bg-slate-100 text-locked-text",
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

function LessonIcon({ state }: { state: "done" | "active" | "available" | "locked" }) {
  if (state === "done") return <CheckCircle2 className="h-5 w-5 text-brand-shadow" />;
  if (state === "active") return <PlayCircle className="h-6 w-6 text-sky-shadow" />;
  if (state === "locked") return <Lock className="h-4 w-4 text-locked-text" />;
  return <Circle className="h-5 w-5 text-slate-300" />;
}

function ExamGateRow({ unit, state }: { unit: UnitPathState["unit"]; state: UnitPathState }) {
  const content = (
    <>
      <span className="relative -ml-[22px] flex h-7 w-7 items-center justify-center rounded-full bg-white ring-2 ring-slate-200">
        {state.examUnlocked ? (
          <GraduationCap className="h-4 w-4 text-gold-shadow" />
        ) : (
          <Lock className="h-3.5 w-3.5 text-locked-text" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black">
          Unit Mastery Exam {unit.isLevelCapstone ? "(Capstone)" : ""}
        </span>
        <span className="block text-[10px] font-semibold text-muted">
          {state.examUnlocked
            ? "10 soal acak · passing 80% · +50 XP"
            : `Selesaikan ${state.lessonsTotal - state.lessonsCompleted} lesson lagi untuk membuka ujian`}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 text-locked-text" />
    </>
  );

  if (state.examUnlocked) {
    return (
      <Link
        href={`/exam/${unit.id}`}
        className="flex items-center gap-3 rounded-xl border-2 border-gold/50 bg-gold-soft px-2.5 py-2 transition hover:border-gold"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="flex cursor-not-allowed items-center gap-3 rounded-xl border-2 border-slate-200 bg-slate-50 px-2.5 py-2">
      {content}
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

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl border bg-white",
        state.locked ? "border-slate-200 opacity-80" : "border-slate-200 shadow-sm",
        state.status === "in_progress" && "ring-2 ring-sky/30",
        state.status === "completed" && "ring-1 ring-brand/30",
      )}
    >
      <div className="h-2 w-full" style={{ backgroundColor: state.locked ? "#E5E7EB" : unit.themeColor }} />
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black",
                state.locked ? "bg-locked text-locked-text" : "bg-slate-50 text-ink",
              )}
              style={!state.locked ? { color: unit.themeColor } : undefined}
            >
              {state.locked ? <Lock className="h-5 w-5" /> : unit.order}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-base font-black leading-snug sm:text-lg">{unit.title}</h2>
                {unit.isLevelCapstone ? (
                  <span className="chip bg-gold-soft text-[9px] text-[#8a6a00]">
                    <Trophy className="h-3 w-3" /> Capstone
                  </span>
                ) : null}
                {state.status === "completed" ? (
                  <span className="chip bg-brand-soft text-[9px] text-brand-shadow">
                    <CheckCircle2 className="h-3 w-3" /> Lulus
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">{unit.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {unit.grammarFocus.slice(0, 3).map((focus) => (
                  <span key={focus} className="chip bg-slate-100 text-[9px] text-muted">
                    {focus}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {!state.locked ? (
            <span className="chip bg-slate-50 text-[10px] text-muted">
              {state.lessonsCompleted}/{state.lessonsTotal} lesson
            </span>
          ) : null}
        </div>

        {state.locked ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-muted">
            <Lock className="h-4 w-4 text-locked-text" /> Lulus Unit Mastery Exam unit sebelumnya untuk membuka unit ini.
          </p>
        ) : (
          <div className="mt-4">
            <div className="relative space-y-1.5 border-l-2 border-dashed border-slate-200 pl-3">
              {unit.lessons.map((lesson, lessonIndex) => {
                const done = snapshot.completedLessonIds.has(lesson.id);
                const isActive = !done && lesson.id === activeLessonId;
                const score = snapshot.lessonScores.get(lesson.id)?.bestScore;
                const icon = done ? "done" : isActive ? "active" : "available";
                return (
                  <Link
                    key={lesson.id}
                    href={`/lesson/${lesson.id}`}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-2.5 py-2 transition",
                      isActive ? "bg-sky-soft ring-1 ring-sky/30" : "hover:bg-slate-50",
                    )}
                  >
                    <span className="relative -ml-[22px] flex h-7 w-7 items-center justify-center rounded-full bg-white ring-2 ring-slate-200">
                      <LessonIcon state={icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">
                        {lessonIndex + 1}. {lesson.title.split("—").pop()?.trim() ?? lesson.title}
                      </span>
                      <span className="block text-[10px] font-semibold text-muted">
                        {lesson.estimatedMinutes} menit · +{lesson.xpReward} XP
                        {score !== undefined ? ` · skor ${score}%` : ""}
                      </span>
                    </span>
                    {done ? (
                      <span className="chip bg-brand-soft text-[9px] text-brand-shadow">Selesai</span>
                    ) : isActive ? (
                      <span className="chip bg-sky text-[9px] text-white">Mulai</span>
                    ) : (
                      <ChevronRight className="h-4 w-4 text-locked-text" />
                    )}
                  </Link>
                );
              })}

              <div className="pt-1">
                {state.examPassed ? (
                  <div className="flex items-center gap-3 rounded-xl bg-brand-soft px-2.5 py-2">
                    <span className="relative -ml-[22px] flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white ring-2 ring-white">
                      <Trophy className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-black text-brand-shadow">Unit Mastery Exam lulus</span>
                      <span className="block text-[10px] font-semibold text-brand-shadow/80">
                        Skor terbaik {state.bestExamScore ?? 0}%
                      </span>
                    </span>
                    <Link href={`/exam/${unit.id}`} className="chip bg-white text-[9px] text-brand-shadow">
                      Ulangi
                    </Link>
                  </div>
                ) : (
                  <ExamGateRow unit={unit} state={state} />
                )}
              </div>
            </div>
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
    ? `Lanjut: ${nextLesson.title.split("—").pop()?.trim() ?? nextLesson.title}`
    : active?.examPassed
      ? "Ulangi Unit Exam"
      : "Siapkan Ujian Unit";

  const c2Complete =
    currentLevel === "C2" && path.completedUnits === path.totalUnits && path.totalUnits > 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-5">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3fa800] via-[#58CC02] to-[#8ee000] p-5 text-white sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 right-16 h-40 w-40 rounded-full bg-black/10" />
          <div className="relative">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/75">
              Halo, {user.displayName.split(" ")[0]}!
            </p>
            <h1 className="mt-1 text-2xl font-black leading-tight sm:text-3xl">
              {c2Complete ? "Kamu sudah menaklukkan seluruh CEFR. Luar biasa!" : `Level ${currentLevel} · ${LEVEL_LABELS[currentLevel]}`}
            </h1>
            <p className="mt-2 max-w-lg text-sm font-semibold leading-relaxed text-white/85">
              {active
                ? `Unit aktif: ${active.unit.title}. ${path.completedUnits}/${path.totalUnits} unit di level ini sudah lulus.`
                : "Semua unit di level ini sudah selesai. Gunakan level switcher untuk review atau lanjut ke level berikutnya."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href={ctaHref} className="btn-3d btn-white !min-h-11 !text-xs">
                <PlayCircle className="h-4 w-4 text-brand-shadow" /> {ctaLabel}
              </Link>
              <span className="chip bg-white/15 text-white">
                <Zap className="h-3.5 w-3.5" /> {user.totalXp} XP total
              </span>
              <span className="chip bg-white/15 text-white">
                <Flame className="h-3.5 w-3.5" /> {user.currentStreak} hari
              </span>
            </div>
            <div className="mt-4 max-w-sm">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-white/80">
                <span>Progres level</span>
                <span>
                  {path.completedUnits}/{path.totalUnits} unit
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/20">
                <div className="h-full rounded-full bg-white" style={{ width: `${path.percent}%` }} />
              </div>
            </div>
          </div>
        </section>

        {c2Complete ? (
          <section className="card flex items-center gap-4 border-gold/40 bg-gold-soft p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-[#4a3800]">
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-black">Badge CEFR C2 Master terbuka</p>
              <p className="text-xs font-semibold text-[#8a6a00]">Teruskan dengan TOEFL ITP full simulation untuk mengukur kemampuanmu.</p>
            </div>
          </section>
        ) : null}

        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted">
            <BookOpen className="h-4 w-4" /> Jalur belajar {currentLevel}
          </h2>
          <span className="text-[10px] font-bold text-muted">{CURRICULA[currentLevel].units.length} unit</span>
        </div>

        <div className="space-y-4">
          {path.units.map((state) => (
            <UnitPath key={state.unit.id} state={state} snapshot={snapshot} />
          ))}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <DailyGoalCard xp={today?.xpEarned ?? 0} goal={user.dailyGoalXp} />
        <StreakCalendar days={activity} />

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
              <RotateCcw className="h-3.5 w-3.5" /> Mistake Bank
            </p>
            <span className="chip bg-coral-soft text-[9px] text-coral-shadow">{mistakes.active} aktif</span>
          </div>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-muted">
            {mistakes.active > 0
              ? `${mistakes.active} soal menunggu diulang. Jawab benar 2 kali berturut-turut untuk menguasainya.`
              : "Belum ada soal salah. Terus pertahankan akurasimu!"}
          </p>
          <Link href="/review" className="btn-3d btn-white mt-3 w-full !min-h-10 !text-[11px]">
            Buka Review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
            <Star className="h-3.5 w-3.5 text-gold-shadow" /> Level overview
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
                    isCurrent ? "bg-brand-soft font-black text-brand-shadow" : "text-muted",
                  )}
                >
                  <span className="flex items-center gap-2">
                    {locked ? <Lock className="h-3 w-3" /> : <span className="font-black">{level}</span>}
                    <span>{LEVEL_LABELS[level]}</span>
                  </span>
                  <span className="text-[10px] font-semibold">{locked ? "terkunci" : `${units} unit`}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="bg-toefl-soft p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-toefl-shadow">
              <Headphones className="h-3.5 w-3.5" /> Simulasi TOEFL ITP
            </p>
            <p className="mt-1.5 text-sm font-black text-ink">Ukur kemampuanmu di skala 310–677.</p>
            <Link href="/toefl" className="btn-3d btn-white mt-3 w-full !min-h-10 !text-[11px]">
              Buka TOEFL <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
