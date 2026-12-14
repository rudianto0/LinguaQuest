import Link from "next/link";
import { Compass } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <Logo />
      <span className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-soft text-sky-shadow">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-4 text-2xl font-black">Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-md text-sm font-semibold leading-relaxed text-muted">
        Tautan yang kamu buka mungkin sudah dipindahkan, atau level/lesson tersebut belum tersedia.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link href="/learn" className="btn-3d btn-brand">
          Kembali ke belajar
        </Link>
        <Link href="/" className="btn-3d btn-white">
          Beranda
        </Link>
      </div>
    </main>
  );
}
