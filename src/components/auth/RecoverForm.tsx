"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { PasswordInput } from "./PasswordInput";
import { RecoveryCodeDialog } from "./RecoveryCodeDialog";

export function RecoverForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [newCode, setNewCode] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru belum sama.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, recoveryCode, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Pemulihan gagal. Periksa data kamu.");
        return;
      }
      setNewCode(data.recoveryCode);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <span className="chip bg-sky-soft text-sky-shadow">
        <ShieldCheck className="h-3.5 w-3.5" /> Pemulihan akun
      </span>
      <h1 className="mt-4 text-3xl font-black tracking-tight">Reset password</h1>
      <p className="mt-2 text-sm font-semibold text-muted">
        Masukkan username, recovery code, dan password baru. Setelah berhasil, recovery code lama tidak berlaku lagi.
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
          <label htmlFor="username" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <UserRound className="h-3.5 w-3.5" /> Username
          </label>
          <input
            id="username"
            className="input-field"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Username akunmu"
            value={username}
            onChange={(event) => setUsername(event.target.value.toLowerCase())}
            required
          />
        </div>
        <div>
          <label htmlFor="recoveryCode" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <KeyRound className="h-3.5 w-3.5" /> Recovery code
          </label>
          <input
            id="recoveryCode"
            className="input-field text-center font-black tracking-[0.18em]"
            placeholder="XXXX-XXXX-XXXX"
            autoComplete="off"
            spellCheck={false}
            value={recoveryCode}
            onChange={(event) => setRecoveryCode(event.target.value.toUpperCase())}
            required
          />
        </div>
        <div>
          <label htmlFor="newPassword" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted">
            <LockKeyhole className="h-3.5 w-3.5" /> Password baru
          </label>
          <PasswordInput
            id="newPassword"
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            minLength={6}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-black uppercase tracking-wide text-muted">
            Ulangi password baru
          </label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Ketik ulang password baru"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-3d btn-sky w-full text-sm">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {loading ? "Memproses..." : "Reset password"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm font-semibold text-muted">
        Ingat password?{" "}
        <Link href="/login" className="font-black text-sky-shadow hover:underline">
          Kembali masuk
        </Link>
      </p>
      <p className="mt-2 text-center text-[11px] font-semibold leading-relaxed text-muted">
        Lupa recovery code juga? Hubungi admin agar akunmu direset secara darurat.
      </p>

      <RecoveryCodeDialog
        open={Boolean(newCode)}
        code={newCode ?? ""}
        title="Recovery code baru"
        description="Password berhasil diubah. Simpan recovery code baru ini; kode lama sudah tidak berlaku."
        confirmLabel="Lanjut ke halaman masuk"
        onConfirm={() => router.push("/login")}
      />
    </div>
  );
}
