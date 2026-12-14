"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Gauge, Loader2, Sparkles } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

type Choice = "beginner" | "placement";

export function OnboardingChoice({ displayName }: { displayName: string }) {
  const router = useRouter();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = async (path: Choice) => {
    if (choice) return;
    setChoice(path);
    setError(null);
    try {
      const response = await fetch(`/api/onboarding/${path}`, { method: "POST" });
      const data = (await response.json()) as { redirectTo?: string; error?: string };
      if (response.status === 401) {
        router.replace("/login?reason=invalid");
        return;
      }
      if (!response.ok) {
        setError(data.error ?? "Tidak dapat memulai. Coba lagi.");
        return;
      }
      router.replace(data.redirectTo ?? "/learn");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu.");
    } finally {
      setChoice(null);
    }
  };

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#eaf9df] via-[#f7fbf3] to-transparent" />
      <div className="container-app relative max-w-3xl py-6">
        <header className="flex items-center justify-between">
          <Logo />
          <LogoutButton variant="icon" />
        </header>

        <div className="mt-10 text-center">
          <span className="chip bg-brand-soft text-brand-shadow">
            <Sparkles className="h-3.5 w-3.5" /> Selamat datang, {displayName.split(" ")[0]}
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Mau mulai dari mana?</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-semibold leading-relaxed text-muted">
            Pilih mulai dari dasar, atau ikuti Placement Test 20 soal untuk menemukan level yang paling pas.
            Kamu bisa berubah pikiran sebelum mulai belajar.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mx-auto mt-6 max-w-lg rounded-xl border border-coral/30 bg-coral-soft p-3 text-center text-sm font-semibold text-coral-shadow"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void start("beginner")}
            disabled={choice !== null}
            className={cn(
              "group flex h-full flex-col rounded-3xl border-2 border-brand/30 bg-white p-5 text-left shadow-sm transition",
              "hover:-translate-y-0.5 hover:border-brand hover:shadow-md disabled:opacity-60",
            )}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-shadow">
              <BookOpen className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-black">Mulai dari dasar (A1)</h2>
            <p className="mt-2 flex-1 text-sm font-semibold leading-relaxed text-muted">
              Langsung masuk ke materi A1 dari unit pertama. Cocok kalau kamu ingin membangun fondasi dari awal
              tanpa tes.
            </p>
            <span className="btn-3d btn-brand mt-4 w-full text-sm">
              {choice === "beginner" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Mulai belajar dari A1
            </span>
          </button>

          <button
            type="button"
            onClick={() => void start("placement")}
            disabled={choice !== null}
            className={cn(
              "group flex h-full flex-col rounded-3xl border-2 border-sky/30 bg-white p-5 text-left shadow-sm transition",
              "hover:-translate-y-0.5 hover:border-sky hover:shadow-md disabled:opacity-60",
            )}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-soft text-sky-shadow">
              <Gauge className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-black">Ikuti Placement Test</h2>
            <p className="mt-2 flex-1 text-sm font-semibold leading-relaxed text-muted">
              20 soal singkat untuk mengukur level A1 sampai C1. Hasilnya langsung membuka level yang sesuai,
              lebih tinggi dari A1.
            </p>
            <span className="btn-3d btn-white mt-4 w-full text-sm">
              {choice === "placement" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Cek levelku dulu
            </span>
          </button>
        </div>

        <p className="mt-6 text-center text-[11px] font-semibold text-muted">
          Placement Test bukan ujian wajib. Kamu selalu bisa mengulang materi dari level yang lebih rendah.
        </p>
      </div>
    </main>
  );
}
