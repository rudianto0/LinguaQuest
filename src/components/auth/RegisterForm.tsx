"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, LockKeyhole, Sparkles, UserRound } from "lucide-react";
import { PasswordInput } from "./PasswordInput";
import { RecoveryCodeDialog } from "./RecoveryCodeDialog";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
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
        setError(data.error ?? "Pendaftaran gagal. Coba lagi.");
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
      <span className="chip bg-gold-soft text-[#8a6a00]">
        <Sparkles className="h-3.5 w-3.5" /> Gratis selamanya
      </span>
      <h1 className="mt-4 text-3xl font-black tracking-tight">Buat akun baru</h1>
      <p className="mt-2 text-sm font-semibold text-muted">
        Setelah daftar, kamu langsung mengerjakan placement test 20 soal untuk menentukan level awal.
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

      <form onSubmit={submit} className="mt-6 space-y-4">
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
            onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            required
          />
          <p className="mt-1.5 text-[11px] font-semibold text-muted">
            Username tidak bisa diubah dan harus unik.
          </p>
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
          {loading ? "Membuat akun..." : "Daftar & mulai placement test"}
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
          router.replace("/placement");
          router.refresh();
        }}
      />
    </div>
  );
}
