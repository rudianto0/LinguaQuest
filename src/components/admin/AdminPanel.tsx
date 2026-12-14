"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { formatDateId } from "@/lib/datetime";

interface AdminUser {
  id: string;
  displayName: string;
  username: string;
  isActive: boolean;
  mustChangePassword: boolean;
  placementCompleted: boolean;
  maxUnlockedLevel: string;
  totalXp: number;
  currentStreak: number;
  lastActiveDate: string | null;
  createdAt: string;
}

interface AdminStats {
  total: number;
  active: number;
  inactive: number;
}

interface ResetCredentials {
  username: string;
  displayName: string;
  temporaryPassword: string;
  recoveryCode: string;
}

export function AdminPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminStats>({ total: 0, active: 0, inactive: 0 });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
  const [statusSaving, setStatusSaving] = useState(false);

  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [customPassword, setCustomPassword] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [resetSaving, setResetSaving] = useState(false);
  const [credentials, setCredentials] = useState<ResetCredentials | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (status !== "all") params.set("status", status);
      const response = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat daftar user.");
        return;
      }
      setUsers(data.users);
      setStats(data.stats);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, [query, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), query ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [load, query]);

  const toast = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(null), 3000);
  };

  const toggleStatus = async () => {
    if (!statusTarget) return;
    setStatusSaving(true);
    try {
      const response = await fetch(`/api/admin/users/${statusTarget.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !statusTarget.isActive }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mengubah status.");
        return;
      }
      setStatusTarget(null);
      toast(data.isActive ? "Akun diaktifkan kembali." : "Akun dinonaktifkan.");
      await load();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setStatusSaving(false);
    }
  };

  const resetPassword = async () => {
    if (!resetTarget) return;
    setResetSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${resetTarget.id}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(useCustom && customPassword ? { password: customPassword } : {}),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mereset password.");
        return;
      }
      setResetTarget(null);
      setCredentials(data as ResetCredentials);
      setCustomPassword("");
      setUseCustom(false);
      await load();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setResetSaving(false);
    }
  };

  const copyCredentials = async () => {
    if (!credentials) return;
    const text = `Username: ${credentials.username}\nPassword sementara: ${credentials.temporaryPassword}\nRecovery code: ${credentials.recoveryCode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const filteredLabel = status === "all" ? "semua status" : status === "active" ? "aktif" : "nonaktif";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Manajemen User</h1>
          <p className="mt-1 text-sm font-semibold text-muted">
            Kelola status akun dan reset password darurat untuk seluruh siswa.
          </p>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="btn-3d btn-white !min-h-10 !text-xs">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Muat ulang
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total user", value: stats.total, icon: Users, color: "bg-toefl-soft text-toefl-shadow" },
          { label: "Aktif", value: stats.active, icon: CheckCircle2, color: "bg-brand-soft text-brand-shadow" },
          { label: "Nonaktif", value: stats.inactive, icon: Ban, color: "bg-coral-soft text-coral-shadow" },
        ].map((card) => (
          <div key={card.label} className="card flex items-center gap-3 p-4">
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", card.color)}>
              <card.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted">{card.label}</p>
              <p className="text-2xl font-black">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-coral/30 bg-coral-soft p-3 text-sm font-bold text-coral-shadow">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-xl border border-brand/30 bg-brand-soft p-3 text-sm font-bold text-brand-shadow">{message}</div>
      ) : null}

      <div className="card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input-field !min-h-11 pl-10 text-sm"
              placeholder="Cari nama atau username..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { value: "all", label: "Semua" },
              { value: "active", label: "Aktif" },
              { value: "inactive", label: "Nonaktif" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatus(item.value)}
                className={cn(
                  "rounded-lg px-3 py-2 text-xs font-black transition",
                  status === item.value ? "bg-white text-ink shadow-sm" : "text-muted",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-muted">
          {loading ? "Memuat..." : `${users.length} user · filter ${filteredLabel}`}
        </p>

        <div className="mt-2 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-muted">
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Level</th>
                <th className="px-3 py-2">XP / Streak</th>
                <th className="px-3 py-2">Terakhir aktif</th>
                <th className="px-3 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 text-sm">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-muted">
                        {user.displayName.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-black">{user.displayName}</p>
                        <p className="text-[11px] font-semibold text-muted">@{user.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col gap-1">
                      <span
                        className={cn(
                          "chip w-fit text-[9px]",
                          user.isActive ? "bg-brand-soft text-brand-shadow" : "bg-coral-soft text-coral-shadow",
                        )}
                      >
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                      {user.mustChangePassword ? (
                        <span className="chip w-fit bg-gold-soft text-[9px] text-[#8a6a00]">Harus ganti password</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-black">{user.maxUnlockedLevel}</span>
                    <p className="text-[10px] font-semibold text-muted">
                      {user.placementCompleted ? "placement selesai" : "belum placement"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-black">{user.totalXp} XP</span>
                    <p className="text-[10px] font-semibold text-muted">🔥 {user.currentStreak} hari</p>
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-muted">
                    {formatDateId(user.lastActiveDate)}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setStatusTarget(user)}
                        className={cn("btn-3d !min-h-9 !px-2.5 !text-[10px]", user.isActive ? "btn-white !text-coral-shadow" : "btn-brand")}
                      >
                        {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetTarget(user)}
                        className="btn-3d btn-white !min-h-9 !px-2.5 !text-[10px]"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> Reset
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-2 space-y-2 md:hidden">
          {users.map((user) => (
            <div key={user.id} className="rounded-2xl border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-black">
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-black">{user.displayName}</p>
                    <p className="text-[11px] font-semibold text-muted">@{user.username}</p>
                  </div>
                </div>
                <span className={cn("chip text-[9px]", user.isActive ? "bg-brand-soft text-brand-shadow" : "bg-coral-soft text-coral-shadow")}>
                  {user.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-muted">
                <span className="chip bg-slate-100">{user.maxUnlockedLevel}</span>
                <span className="chip bg-slate-100">{user.totalXp} XP</span>
                <span className="chip bg-slate-100">🔥 {user.currentStreak}</span>
                <span className="chip bg-slate-100">{formatDateId(user.lastActiveDate)}</span>
              </div>
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setStatusTarget(user)}
                  className={cn("btn-3d flex-1 !min-h-9 !px-2 !text-[10px]", user.isActive ? "btn-white !text-coral-shadow" : "btn-brand")}
                >
                  {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button type="button" onClick={() => setResetTarget(user)} className="btn-3d btn-white flex-1 !min-h-9 !px-2 !text-[10px]">
                  <KeyRound className="h-3.5 w-3.5" /> Reset password
                </button>
              </div>
            </div>
          ))}
        </div>

        {!loading && users.length === 0 ? (
          <div className="py-10 text-center">
            <UserRound className="mx-auto h-8 w-8 text-locked-text" />
            <p className="mt-2 text-sm font-bold text-muted">Tidak ada user yang cocok.</p>
          </div>
        ) : null}
      </div>

      <Modal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={statusTarget?.isActive ? "Nonaktifkan akun?" : "Aktifkan akun?"}
      >
        <div className={cn("flex items-start gap-3 rounded-xl p-3", statusTarget?.isActive ? "bg-coral-soft text-coral-shadow" : "bg-brand-soft text-brand-shadow")}>
          {statusTarget?.isActive ? <Ban className="mt-0.5 h-4 w-4" /> : <CheckCircle2 className="mt-0.5 h-4 w-4" />}
          <p className="text-sm font-semibold leading-relaxed">
            {statusTarget?.isActive
              ? `User ${statusTarget?.displayName} tidak akan bisa login, tetapi progresnya tetap tersimpan.`
              : `User ${statusTarget?.displayName} akan bisa login kembali dengan password yang ada.`}
          </p>
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setStatusTarget(null)} className="btn-3d btn-white flex-1">
            Batal
          </button>
          <button type="button" onClick={toggleStatus} disabled={statusSaving} className={cn("btn-3d flex-1", statusTarget?.isActive ? "btn-coral" : "btn-brand")}>
            {statusSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {statusSaving ? "Menyimpan..." : statusTarget?.isActive ? "Ya, nonaktifkan" : "Ya, aktifkan"}
          </button>
        </div>
      </Modal>

      <Modal open={Boolean(resetTarget)} onClose={() => setResetTarget(null)} title="Reset password darurat">
        <p className="text-sm font-semibold leading-relaxed text-muted">
          Password dan recovery code lama <span className="font-black text-ink">{resetTarget?.displayName}</span> akan
          diganti. Kredensial baru hanya ditampilkan sekali.
        </p>

        <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-sm font-bold">
          <input
            type="checkbox"
            checked={useCustom}
            onChange={(event) => setUseCustom(event.target.checked)}
            className="h-4 w-4 accent-[#58CC02]"
          />
          Gunakan password sementara buatan sendiri
        </label>

        {useCustom ? (
          <input
            className="input-field mt-2"
            placeholder="Minimal 6 karakter"
            value={customPassword}
            onChange={(event) => setCustomPassword(event.target.value)}
            minLength={6}
          />
        ) : (
          <p className="mt-2 rounded-xl bg-sky-soft p-3 text-xs font-semibold text-sky-shadow">
            Password sementara akan dibuat otomatis dengan format acak yang mudah disalin.
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setResetTarget(null)} className="btn-3d btn-white flex-1">
            Batal
          </button>
          <button
            type="button"
            onClick={resetPassword}
            disabled={resetSaving || (useCustom && customPassword.length < 6)}
            className="btn-3d btn-brand flex-1"
          >
            {resetSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            {resetSaving ? "Mereset..." : "Reset sekarang"}
          </button>
        </div>
      </Modal>

      <Modal open={Boolean(credentials)} dismissible={false} title="Kredensial baru — tampil sekali">
        <div className="flex items-start gap-3 rounded-xl bg-gold-soft p-3 text-xs font-semibold leading-relaxed text-[#7a5c00]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          Kirim kredensial ini ke {credentials?.displayName} lewat jalur pribadi. Modal ini tidak dapat dibuka kembali.
        </div>

        <div className="mt-4 space-y-2">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-[9px] font-black uppercase tracking-wider text-muted">Username</p>
            <p className="mt-0.5 select-all font-mono text-sm font-bold">{credentials?.username}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-[9px] font-black uppercase tracking-wider text-muted">Password sementara</p>
            <p className="mt-0.5 select-all font-mono text-lg font-black text-coral-shadow">{credentials?.temporaryPassword}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-[9px] font-black uppercase tracking-wider text-muted">Recovery code baru</p>
            <p className="mt-0.5 select-all font-mono text-lg font-black tracking-[0.14em] text-brand-shadow">
              {credentials?.recoveryCode}
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={copyCredentials} className="btn-3d btn-white flex-1 !text-xs">
            {copied ? <CheckCircle2 className="h-4 w-4 text-brand" /> : <Copy className="h-4 w-4" />}
            {copied ? "Tersalin" : "Salin semua"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCredentials(null);
              setCopied(false);
            }}
            className="btn-3d btn-brand flex-1 !text-xs"
          >
            Selesai
          </button>
        </div>
      </Modal>
    </div>
  );
}
