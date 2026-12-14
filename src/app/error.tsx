"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app-error]", error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <Logo />
      <span className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-coral-soft text-coral-shadow">
        <AlertTriangle className="h-8 w-8" />
      </span>
      <h1 className="mt-4 text-2xl font-black">Ada yang tidak berjalan lancar</h1>
      <p className="mt-2 max-w-md text-sm font-semibold leading-relaxed text-muted">
        Coba muat ulang halaman ini. Progres belajar dan jawabanmu tetap tersimpan di server.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={reset} className="btn-3d btn-brand">
          <RotateCcw className="h-4 w-4" /> Coba lagi
        </button>
        <Link href="/learn" className="btn-3d btn-white">
          Kembali ke belajar
        </Link>
      </div>
    </main>
  );
}
