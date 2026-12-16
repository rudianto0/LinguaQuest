import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock,
  FileText,
  Headphones,
  History,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { db } from "@/db";
import { toeflAttempts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { toeflCefrRecommendation } from "@/lib/toefl/scoring";
import { formatDateId, formatDuration } from "@/lib/datetime";
import { cn } from "@/lib/cn";

export const metadata = { title: "TOEFL ITP" };

function ScoreChart({ attempts }: { attempts: Array<{ totalScore: number; createdAt: Date; id: string }> }) {
  const width = 620;
  const height = 200;
  const paddingX = 34;
  const paddingY = 24;
  const min = 310;
  const max = 677;
  const points = [...attempts].reverse();
  const x = (index: number) =>
    points.length === 1 ? width / 2 : paddingX + (index / (points.length - 1)) * (width - paddingX * 2);
  const y = (score: number) => paddingY + (1 - (score - min) / (max - min)) * (height - paddingY * 2);
  const path = points.map((attempt, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(attempt.totalScore)}`).join(" ");

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
          <BarChart3 className="h-3.5 w-3.5" /> Riwayat skor
        </p>
        <span className="text-[10px] font-bold text-muted">{points.length} percobaan</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 w-full" role="img" aria-label="Grafik skor TOEFL">
        {[310, 400, 500, 600, 677].map((value) => (
          <g key={value}>
            <line
              x1={paddingX}
              x2={width - paddingX}
              y1={y(value)}
              y2={y(value)}
              stroke="var(--color-border)"
              strokeWidth="1"
            />
            <text x={4} y={y(value) + 3} fontSize="9" fontWeight="700" fill="var(--color-muted)">
              {value}
            </text>
          </g>
        ))}
        {points.length > 0 ? (
          <path d={path} fill="none" stroke="var(--color-toefl)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        ) : null}
        {points.map((attempt, index) => (
          <g key={attempt.id}>
            <circle cx={x(index)} cy={y(attempt.totalScore)} r="4.5" fill="var(--color-surface)" stroke="var(--color-toefl)" strokeWidth="2.5" />
            <text
              x={x(index)}
              y={y(attempt.totalScore) - 10}
              fontSize="9"
              fontWeight="800"
              fill="var(--color-toefl-shadow)"
              textAnchor="middle"
            >
              {attempt.totalScore}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[9px] font-bold text-muted">
        <span>{points[0] ? formatDateId(points[0].createdAt) : ""}</span>
        <span>{points[points.length - 1] ? formatDateId(points[points.length - 1].createdAt) : ""}</span>
      </div>
    </div>
  );
}

export default async function ToeflDashboardPage() {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const history = await db
    .select()
    .from(toeflAttempts)
    .where(eq(toeflAttempts.userId, user.id))
    .orderBy(desc(toeflAttempts.createdAt))
    .limit(12);

  const latest = history[0] ?? null;
  const best = history.reduce((max, attempt) => Math.max(max, attempt.totalScore), 0);
  const recommendation = latest ? toeflCefrRecommendation(latest.totalScore) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-toefl-soft blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-toefl-shadow">
              <ShieldCheck className="h-3.5 w-3.5" /> Simulasi TOEFL ITP
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Ukur kemampuanmu di skala 310–677
            </h1>
            <p className="mt-2 max-w-lg text-sm font-medium leading-[1.6] text-muted">
              Listening, Structure, dan Reading yang dinilai otomatis. Skor tidak mengubah level CEFR, tetapi menjadi
              tolok ukur progres independen.
            </p>
          </div>
          <div className="rounded-2xl border border-toefl/20 bg-toefl-soft px-5 py-3 text-center">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
              {latest ? "Skor terakhir" : "Belum ada skor"}
            </p>
            <p className="font-display text-4xl font-bold text-toefl-shadow">{latest ? latest.totalScore : "—"}</p>
            <p className="text-[10px] font-semibold text-muted">Best: {best || "—"}</p>
          </div>
        </div>
        {recommendation ? (
          <div className="relative mt-4 rounded-xl border border-toefl/20 bg-toefl-soft p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-toefl-shadow">
              <Target className="h-3.5 w-3.5" /> Estimasi CEFR {recommendation.cefr} · {recommendation.title}
            </p>
            <p className="mt-1 text-xs font-medium text-ink">{recommendation.recommendation}</p>
          </div>
        ) : (
          <div className="relative mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-toefl/20 bg-toefl-soft p-3 text-toefl-shadow">
            <Sparkles className="h-4 w-4" />
            <p className="text-xs font-semibold">Mulai dengan Mini Diagnostic 35 soal untuk mendapatkan baseline cepat.</p>
          </div>
        )}
      </section>

      <div className="grid gap-3 md:grid-cols-3">
        <Link href="/toefl/test/toefl-mini-1?mode=mini" className="card group p-4 transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-soft text-sky-shadow">
            <Clock className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-base font-black">Mini Diagnostic</h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
            35 soal · 30 menit. Cepat, cocok untuk cek progres di sela kesibukan.
          </p>
          <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-sky-shadow">
            12 / 11 / 12 soal <ArrowRight className="h-3 w-3" />
          </p>
        </Link>

        <Link href="/toefl/test/toefl-full-1?mode=full" className="card group p-4 transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-toefl-soft text-toefl-shadow">
            <FileText className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-base font-black">Full Simulation</h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
            140 soal · 115 menit. Kondisi ujian sebenarnya, audio hanya diputar sekali.
          </p>
          <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-toefl-shadow">
            50 / 40 / 50 soal <ArrowRight className="h-3 w-3" />
          </p>
        </Link>

        <div className="card p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-shadow">
            <ListChecks className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-base font-black">Section Practice</h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
            Latih satu seksi saja. Audio boleh diputar ulang, tanpa timer ketat.
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {[
              { key: "listening", label: "Listening", icon: Headphones },
              { key: "structure", label: "Structure", icon: BookOpen },
              { key: "reading", label: "Reading", icon: FileText },
            ].map((section) => (
              <Link
                key={section.key}
                href={`/toefl/test/toefl-full-1?mode=practice&section=${section.key}`}
                className="flex items-center gap-1 rounded-lg bg-canvas px-2 py-1 text-[10px] font-semibold text-muted transition hover:bg-toefl-soft hover:text-toefl-shadow"
              >
                <section.icon className="h-3 w-3" /> {section.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {history.length > 0 ? (
        <ScoreChart attempts={history} />
      ) : (
        <div className="card flex flex-col items-center p-8 text-center">
          <History className="h-10 w-10 text-locked-text" />
          <h2 className="mt-3 text-base font-black">Belum ada riwayat simulasi</h2>
          <p className="mt-1 max-w-md text-xs font-semibold leading-relaxed text-muted">
            Setelah menyelesaikan mini atau full test, grafik skor dan pembahasan akan muncul di sini.
          </p>
          <Link href="/toefl/test/toefl-mini-1?mode=mini" className="btn-3d btn-toefl mt-4">
            Mulai Mini Diagnostic <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {latest ? (
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
              <Trophy className="h-3.5 w-3.5" /> Breakdown percobaan terakhir
            </p>
            <span className="chip bg-toefl-soft text-[10px] text-toefl-shadow">
              {latest.mode === "practice" && latest.section ? `practice · ${latest.section}` : latest.mode}
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { key: "listening", label: "Listening", raw: latest.s1Raw, scaled: latest.s1Scaled, total: 50, color: "bg-sky" },
              { key: "structure", label: "Structure", raw: latest.s2Raw, scaled: latest.s2Scaled, total: 40, color: "bg-gold" },
              { key: "reading", label: "Reading", raw: latest.s3Raw, scaled: latest.s3Scaled, total: 50, color: "bg-toefl" },
            ].map((row) => {
              const isPracticed = !latest.section || latest.section === row.key;
              return (
                <div key={row.key} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>{row.label}</span>
                    <span className="text-muted">
                      {isPracticed ? `${row.raw} benar · scaled ${row.scaled}` : `memakai skor sebelumnya · scaled ${row.scaled}`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-locked">
                    <div
                      className={cn("h-full rounded-full", row.color)}
                      style={{ width: `${Math.round(((row.scaled - 31) / (68 - 31)) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <Link href={`/toefl/review/${latest.id}`} className="btn-3d btn-white mt-3 w-full !min-h-10 !text-xs">
            Tinjau pembahasan & transkrip <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : null}

      {history.length > 0 ? (
        <section className="card p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted">
            <History className="h-3.5 w-3.5" /> Riwayat percobaan
          </p>
          <div className="mt-2 divide-y divide-slate-100">
            {history.map((attempt) => (
              <div key={attempt.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black">
                    {attempt.totalScore} <span className="text-[10px] font-bold text-muted">/ 677</span>
                  </p>
                  <p className="text-[10px] font-semibold text-muted">
                    {formatDateId(attempt.createdAt)} · {attempt.mode}
                    {attempt.section ? ` · ${attempt.section}` : ""} · {formatDuration(attempt.durationSeconds)}
                  </p>
                </div>
                <span className="chip bg-slate-100 text-[9px] text-muted">
                  L {attempt.s1Scaled} · S {attempt.s2Scaled} · R {attempt.s3Scaled}
                </span>
                <Link
                  href={`/toefl/review/${attempt.id}`}
                  className="text-[10px] font-black uppercase tracking-wide text-toefl-shadow hover:underline"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <p className="pb-2 text-center text-[10px] font-semibold leading-relaxed text-muted">
        Skor TOEFL ITP pada aplikasi ini adalah estimasi berbasis tabel konversi dan bukan skor resmi ETS.
      </p>
    </div>
  );
}
