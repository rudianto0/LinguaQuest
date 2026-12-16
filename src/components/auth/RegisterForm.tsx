"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Check, Loader2, LockKeyhole, Sparkles, UserRound, X } from "lucide-react";
import { PasswordInput } from "./PasswordInput";
import { RecoveryCodeDialog } from "./RecoveryCodeDialog";

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState<string | null>(null);

  useEffect(() => {
    if (username.length < 3) {
      setUsernameStatus("idle");
      setUsernameMessage(null);
      return;
    }

    const controller = new AbortController();
    setUsernameStatus("checking");
    setUsernameMessage(null);

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/auth/username-availability?username=${encodeURIComponent(username)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as {
          available?: boolean;
          reason?: string | null;
          message?: string;
        };
        if (!response.ok) {
          setUsernameStatus("idle");
          return;
        }
        setUsernameStatus(
          data.available ? "available" : data.reason === "invalid" ? "invalid" : "taken",
        );
        setUsernameMessage(data.message ?? null);
      } catch (fetchError) {
        if ((fetchError as Error).name !== "AbortError") setUsernameStatus("idle");
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [username]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldError(null);
    if (password !== confirmPassword) {
      setError("Konfirmasi password belum sama.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        const message = data.error ?? "Pendaftaran gagal. Coba lagi.";
        if (data.field === "username") {
          setFieldError(message);
          setUsernameStatus("taken");
        } else {
          setError(message);
        }
        return;
      }
      setRecoveryCode(data.recoveryCode);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <span className="chip bg-gold-soft text-gold-shadow">
        <Sparkles className="h-3.5 w-3.5" /> Gratis selamanya
      </span>
      <h1 className="mt-4 text-3xl font-black tracking-tight">Buat akun baru</h1>
      <p className="mt-2 text-sm font-semibold text-muted">
        Setelah daftar, pilih mau mulai dari materi dasar atau ikut Placement Test untuk menentukan levelmu.
      </p>

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-semibold text-coral-shadow"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="displayName" className="mb-1.5 block text-xs font-black uppercase tracking-wide text-muted">
            Nama tampilan
          </label>
          <input
            id="displayName"
            className="input-field"
            placeholder="Mis. Rina Putri"
            autoComplete="name"
            maxLength={64}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="username" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <UserRound className="h-3.5 w-3.5" /> Username
          </label>
          <input
            id="username"
            className="input-field"
            placeholder="huruf kecil, angka, underscore (3–20)"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            minLength={3}
            maxLength={20}
            pattern="[a-z0-9_]+"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
              setFieldError(null);
            }}
            aria-invalid={usernameStatus === "taken" || usernameStatus === "invalid"}
            aria-describedby="username-status"
            required
          />
          <div id="username-status" aria-live="polite" className="mt-1.5 text-[11px] font-semibold">
            {fieldError || usernameStatus === "taken" ? (
              <p className="flex items-center gap-1 text-coral-shadow">
                <X className="h-3.5 w-3.5" /> {fieldError ?? usernameMessage ?? "Username sudah digunakan."}
              </p>
            ) : usernameStatus === "checking" ? (
              <p className="flex items-center gap-1 text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memeriksa ketersediaan...
              </p>
            ) : usernameStatus === "available" ? (
              <p className="flex items-center gap-1 text-brand-shadow">
                <Check className="h-3.5 w-3.5" /> {usernameMessage ?? "Username tersedia."}
              </p>
            ) : usernameStatus === "invalid" ? (
              <p className="flex items-center gap-1 text-coral-shadow">
                <AlertCircle className="h-3.5 w-3.5" /> {usernameMessage ?? "Username tidak valid."}
              </p>
            ) : (
              <p className="text-muted">Username tidak bisa diubah dan harus unik.</p>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <LockKeyhole className="h-3.5 w-3.5" /> Password
          </label>
          <PasswordInput
            id="password"
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-black uppercase tracking-wide text-muted">
            Ulangi password
          </label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Ketik ulang password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-3d btn-brand w-full text-sm">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {loading ? "Membuat akun..." : "Daftar"}
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] font-semibold leading-relaxed text-muted">
        Dengan mendaftar, kamu menyimpan recovery code yang akan ditampilkan berikutnya. Tidak ada email yang
        dikumpulkan.
      </p>

      <p className="mt-5 text-center text-sm font-semibold text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-black text-brand-shadow hover:underline">
          Masuk
        </Link>
      </p>

      <RecoveryCodeDialog
        open={Boolean(recoveryCode)}
        code={recoveryCode ?? ""}
        onConfirm={() => {
          router.replace("/onboarding");
          router.refresh();
        }}
      />
    </div>
  );
}
