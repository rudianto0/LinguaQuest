"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Info, Loader2, LockKeyhole, UserRound } from "lucide-react";
import { PasswordInput } from "./PasswordInput";

export function LoginForm({
  initialError,
  initialNotice,
}: {
  initialError?: string | null;
  initialNotice?: string | null;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal masuk. Coba lagi.");
        return;
      }
      router.push(data.redirectTo ?? "/learn");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <span className="chip bg-brand-soft text-brand-shadow">Selamat datang kembali</span>
      <h1 className="mt-4 text-3xl font-black tracking-tight">Masuk ke LinguaQuest</h1>
      <p className="mt-2 text-sm font-semibold text-muted">
        Lanjutkan progres belajarmu. Streak dan XP menunggumu hari ini.
      </p>

      {initialError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-semibold text-coral-shadow"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {initialError}
        </div>
      ) : null}

      {initialNotice ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-xl border border-sky/30 bg-sky-soft p-3 text-sm font-semibold text-sky-shadow"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          {initialNotice}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-semibold text-coral-shadow"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="username" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <UserRound className="h-3.5 w-3.5" /> Username
          </label>
          <input
            id="username"
            className="input-field"
            placeholder="mis. rina_2026"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => setUsername(event.target.value.toLowerCase())}
            required
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
              <LockKeyhole className="h-3.5 w-3.5" /> Password
            </label>
            <Link href="/recover" className="text-xs font-bold text-sky-shadow hover:underline">
              Lupa password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            placeholder="Masukkan password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-3d btn-brand w-full text-sm">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {loading ? "Memeriksa..." : "Masuk"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm font-semibold text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-black text-brand-shadow hover:underline">
          Daftar gratis
        </Link>
      </p>
    </div>
  );
}
