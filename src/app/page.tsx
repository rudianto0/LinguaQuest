import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Flame,
  GraduationCap,
  Headphones,
  Lock,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import { getCurrentUser, redirectTargetForUser } from "@/lib/auth";
import { Logo } from "@/components/ui/Logo";

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect(redirectTargetForUser(user));

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-brand-soft via-canvas to-transparent" />
      <div className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-sky-soft blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-40 h-72 w-72 rounded-full bg-gold-soft blur-3xl" />

      <header className="container-app relative flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
        <Logo className="shrink-0" />
        <nav className="flex items-center gap-2 sm:shrink-0">
          <Link href="/login" className="btn-3d btn-white flex-1 !min-h-10 !px-3 !text-[11px] sm:flex-none sm:!min-h-11 sm:!px-4 sm:!text-xs">
            Masuk
          </Link>
          <Link href="/register" className="btn-3d btn-brand flex-1 !min-h-10 !px-3 !text-[11px] sm:flex-none sm:!min-h-11 sm:!px-4 sm:!text-xs">
            Daftar gratis
          </Link>
        </nav>
      </header>

      <section className="container-app relative grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-16">
        <div>
          <span className="chip bg-white text-brand shadow-sm ring-1 ring-black/5">
            <Sparkles className="h-3.5 w-3.5" /> CEFR A1 – C2 · TOEFL ITP
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Belajar bahasa Inggris
            <span className="block text-brand">dengan ritme yang tenang.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base font-semibold leading-relaxed text-muted sm:text-lg">
            Placement test di awal, jalur belajar berjenjang, latihan listening dengan pelafalan IPA, mistake bank,
            dan simulasi TOEFL ITP. Semua dalam satu web app — gratis, tanpa API key.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="btn-3d btn-brand text-base sm:min-w-52">
              Mulai petualangan <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/login" className="btn-3d btn-white text-base sm:min-w-40">
              Sudah punya akun
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
            {levels.map((level, index) => {
              const unlocked = index < 4;
              return (
                <span
                  key={level}
                  className={
                    unlocked
                      ? "flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1.5 text-[10px] font-black text-brand-shadow"
                      : "flex items-center gap-1 rounded-full bg-locked px-2.5 py-1.5 text-[10px] font-black text-locked-text"
                  }
                >
                  {!unlocked ? <Lock className="h-3 w-3" /> : null}
                  {level}
                </span>
              );
            })}
            <span className="text-[11px] font-semibold text-locked-text">Level C1–C2 terbuka setelah lulus ujian</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -left-4 -top-20 z-10 hidden rotate-[-6deg] rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 shadow-sm sm:block">
            <p className="text-[10px] font-black uppercase tracking-wide text-gold-shadow">Daily streak</p>
            <p className="flex items-center gap-1 text-xl font-black text-ink">
              <Flame className="h-5 w-5 fill-gold text-gold-shadow" /> 12 hari
            </p>
          </div>
          <div className="card relative overflow-hidden p-4 shadow-xl">
            <div className="rounded-2xl bg-gradient-to-br from-sky/10 to-brand/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-sky-shadow">Unit 3 · A1</p>
                  <p className="mt-1 text-lg font-black">Daily Routines</p>
                </div>
                <span className="chip bg-white text-brand-shadow">
                  <Trophy className="h-3.5 w-3.5" /> +20 XP
                </span>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  { icon: BookOpen, label: "Kosakata inti", done: true },
                  { icon: Headphones, label: "Listening & struktur", done: true },
                  { icon: GraduationCap, label: "Reading & penggunaan", done: false },
                  { icon: Swords, label: "Unit mastery exam", done: false },
                ].map((item, index) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-bold ${
                      item.done ? "border-brand/30 bg-white text-ink" : "border-border bg-white/60 text-muted"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        item.done ? "bg-brand text-white" : "bg-locked text-locked-text"
                      }`}
                    >
                      {item.done ? <item.icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </span>
                    {item.label}
                    <span className="ml-auto text-[10px] font-black uppercase text-locked-text">
                      {item.done ? "Selesai" : index === 2 ? "Sekarang" : "Terkunci"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-white px-3 py-2">
                <span className="text-xs font-bold text-muted">Progres unit</span>
                <span className="text-xs font-black text-brand-shadow">2 / 4 lesson</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-4 hidden rotate-[4deg] rounded-2xl border border-toefl/30 bg-toefl-soft px-4 py-3 shadow-sm sm:block">
            <p className="text-[10px] font-black uppercase tracking-wide text-toefl-shadow">TOEFL ITP sim</p>
            <p className="text-xl font-black text-ink">517</p>
            <p className="text-[10px] font-semibold text-muted">Estimasi B1 → B2</p>
          </div>
        </div>
      </section>

      <section className="container-app relative pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: GraduationCap,
              title: "Placement test 20 soal",
              body: "Tentukan level awal A1–C1 secara otomatis, lalu belajar dengan urutan yang tepat.",
              color: "bg-brand-soft text-brand-shadow",
            },
            {
              icon: Headphones,
              title: "Listening + IPA",
              body: "Web Speech API, mode lambat 0.68x, panduan baca Indonesia, dan contoh kalimat.",
              color: "bg-sky-soft text-sky-shadow",
            },
            {
              icon: Swords,
              title: "Unit exam gate",
              body: "Lulus 80% untuk membuka unit berikutnya. Soal acak dari bank 18+ per unit.",
              color: "bg-coral-soft text-coral-shadow",
            },
            {
              icon: Trophy,
              title: "TOEFL ITP 310–677",
              body: "Mini diagnostic, full simulation, dan analitik skor per seksi.",
              color: "bg-toefl-soft text-toefl-shadow",
            },
          ].map((feature) => (
            <div key={feature.title} className="card p-5">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${feature.color}`}>
                <feature.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-black">{feature.title}</h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="container-app relative flex flex-col items-center justify-between gap-3 border-t border-border py-6 text-xs font-medium text-muted sm:flex-row">
        <Logo size="sm" />
        <p>Dibuat untuk belajar mandiri. Progres tersimpan aman di akunmu.</p>
      </footer>
    </main>
  );
}
