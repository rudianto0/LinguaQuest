import Link from "next/link";
import { BookOpenCheck, Flame, Headphones, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#3fa800] via-[#58CC02] to-[#8ee000] p-10 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-black/10" />
        <Logo href="/" className="relative [&_span:last-child]:text-white" />

        <div className="relative my-auto max-w-md">
          <h2 className="text-4xl font-black leading-tight">
            Satu langkah kecil setiap hari, <span className="text-gold">level baru</span> setiap bulan.
          </h2>
          <p className="mt-4 text-sm font-semibold leading-relaxed text-white/85">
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
              <li key={item.text} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs font-semibold text-white/70">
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
            className="text-[11px] font-black uppercase tracking-wide text-muted transition hover:text-ink sm:text-xs"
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
