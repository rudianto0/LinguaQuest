import Link from "next/link";
import { BookOpenCheck, Flame, Headphones, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-surface p-10 lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-soft blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-sky-soft blur-3xl" />
        <Logo href="/" className="relative" />

        <div className="relative my-auto max-w-md">
          <h2 className="font-display text-4xl font-bold leading-tight text-ink">
            Satu langkah kecil setiap hari, <span className="text-brand">level baru</span> setiap bulan.
          </h2>
          <p className="mt-4 text-sm font-medium leading-[1.6] text-muted">
            Placement test, 46 unit kurikulum A1–C2, latihan audio, mistake bank, dan simulasi TOEFL ITP. Semua
            tersimpan dalam progres akunmu.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              { icon: BookOpenCheck, text: "Kurikulum CEFR terstruktur A1 sampai C2" },
              { icon: Headphones, text: "Audio native via Web Speech API + IPA" },
              { icon: Flame, text: "Streak harian, XP, dan badge unit" },
              { icon: ShieldCheck, text: "Recovery code aman tanpa email" },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 rounded-xl border border-border bg-canvas px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-ink">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs font-medium text-muted">
          Belajar mandiri, tanpa iklan, tanpa biaya. Progresmu milikmu.
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col">
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-4 sm:px-5 sm:py-5 lg:justify-end">
          <div className="lg:hidden">
            <Logo href="/" size="sm" />
          </div>
          <Link
            href="/"
            className="text-[11px] font-semibold uppercase tracking-wide text-muted transition hover:text-ink sm:text-xs"
          >
            Kembali ke beranda
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-5 pb-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
