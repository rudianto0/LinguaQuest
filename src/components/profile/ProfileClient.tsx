"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Loader2, LogOut, Save, ShieldCheck, Volume2, VolumeX } from "lucide-react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/cn";
import { requestLogout } from "@/lib/client-session";
import { dailyGoalLabel, recommendedGoalMinutes } from "@/lib/xp";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";
import {
  listEnglishVoiceOptions,
  readPreferredVoiceURI,
  writePreferredVoiceURI,
  type VoiceOption,
} from "@/lib/speech/voices";

const GOALS = [20, 40, 60, 100] as const;
const ACCENTS = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "en-AU", label: "English (AU)" },
] as const;

export function ProfileClient({
  initialGoal,
  initialAccent,
  initialSfx,
  mustChangePassword,
  forceChange,
}: {
  initialGoal: number;
  initialAccent: string;
  initialSfx: boolean;
  mustChangePassword: boolean;
  forceChange: boolean;
}) {
  const router = useRouter();
  const [goal, setGoal] = useState(initialGoal);
  const [accent, setAccent] = useState(initialAccent);
  const [sfx, setSfx] = useState(initialSfx);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [prefError, setPrefError] = useState<string | null>(null);
  const { speak } = useSpeechEngine(accent);
  const [voiceOptions, setVoiceOptions] = useState<VoiceOption[]>([]);
  const [voiceUri, setVoiceUri] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    setVoiceSupported(true);
    setVoiceUri(readPreferredVoiceURI() ?? "");
    const load = () => setVoiceOptions(listEnglishVoiceOptions(synth.getVoices(), accent));
    load();
    synth.addEventListener?.("voiceschanged", load);
    const timer = window.setTimeout(load, 600);
    return () => {
      synth.removeEventListener?.("voiceschanged", load);
      window.clearTimeout(timer);
    };
  }, [accent]);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordState, setPasswordState] = useState<"idle" | "saving" | "done">("idle");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const savePreferences = async (patch: Record<string, unknown>) => {
    setSaving(true);
    setSaved(false);
    setPrefError(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await response.json();
      if (!response.ok) {
        setPrefError(data.error ?? "Gagal menyimpan preferensi.");
        return;
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
      router.refresh();
    } catch {
      setPrefError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  const changeGoal = (nextGoal: number) => {
    setGoal(nextGoal);
    void savePreferences({ dailyGoalXp: nextGoal });
  };

  const changeAccent = (nextAccent: string) => {
    setAccent(nextAccent);
    void savePreferences({ preferredAccent: nextAccent });
  };

  const toggleSfx = () => {
    const next = !sfx;
    setSfx(next);
    void savePreferences({ sfxEnabled: next });
  };

  const changeVoice = (nextUri: string) => {
    setVoiceUri(nextUri);
    writePreferredVoiceURI(nextUri || null);
  };

  const testVoice = () => {
    speak("Hello! This is how the listening audio will sound.", { speed: "normal" });
  };

  const submitPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi password baru belum sama.");
      return;
    }
    setPasswordState("saving");
    try {
      const response = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setPasswordError(data.error ?? "Gagal mengganti password.");
        setPasswordState("idle");
        return;
      }
      setPasswordState("done");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.replace("/profile");
      router.refresh();
    } catch {
      setPasswordError("Tidak dapat terhubung ke server.");
      setPasswordState("idle");
    }
  };

  const logout = async () => {
    setLogoutLoading(true);
    try {
      await requestLogout();
      window.location.href = "/login?reason=logout";
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {mustChangePassword || forceChange ? (
        <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-shadow" />
          <div>
            <p className="text-sm font-bold text-gold-shadow">Password sementara aktif</p>
            <p className="mt-0.5 text-xs font-medium text-gold-shadow">
              Admin telah mereset password akunmu. Ganti password sekarang agar akun tetap aman.
            </p>
          </div>
        </div>
      ) : null}

      <section className="card p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-black">
              <Save className="h-4 w-4 text-sky-shadow" /> Preferensi belajar
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-muted">Perubahan tersimpan otomatis.</p>
          </div>
          {saving ? <Loader2 className="h-4 w-4 animate-spin text-muted" /> : null}
          {saved ? (
            <span className="chip bg-brand-soft text-[10px] text-brand-shadow">
              <Check className="h-3 w-3" /> Tersimpan
            </span>
          ) : null}
        </div>

        {prefError ? (
          <p className="mt-3 rounded-xl bg-coral-soft p-2.5 text-xs font-bold text-coral-shadow">{prefError}</p>
        ) : null}

        <div className="mt-4">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted">Daily goal</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GOALS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => changeGoal(item)}
                className={cn(
                  "rounded-xl border-2 p-3 text-left transition",
                  goal === item ? "border-brand bg-brand-soft" : "border-slate-200 bg-white hover:border-sky/40",
                )}
              >
                <p className="text-sm font-black">{dailyGoalLabel(item)}</p>
                <p className="text-[10px] font-semibold text-muted">
                  {item} XP · ~{recommendedGoalMinutes(item)} mnt
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">Aksen suara</p>
            <select
              value={accent}
              onChange={(event) => changeAccent(event.target.value)}
              className="input-field mt-2 !min-h-11 text-sm"
            >
              {ACCENTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[10px] font-semibold text-muted">
              Bergantung pada suara yang tersedia di browser/OS.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">Efek suara</p>
            <button
              type="button"
              onClick={toggleSfx}
              className={cn(
                "mt-2 flex w-full items-center gap-3 rounded-xl border-2 bg-white p-3 text-left transition",
                sfx ? "border-brand" : "border-slate-200",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  sfx ? "bg-brand-soft text-brand-shadow" : "bg-slate-100 text-muted",
                )}
              >
                {sfx ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-black">{sfx ? "Aktif" : "Mute"}</span>
                <span className="block text-[10px] font-semibold text-muted">Nada benar/salah & fanfare</span>
              </span>
              <span
                className={cn(
                  "relative h-6 w-11 rounded-full transition",
                  sfx ? "bg-brand" : "bg-slate-300",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition",
                    sfx ? "left-[22px]" : "left-0.5",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted">Suara listening &amp; narasi</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <select
              value={voiceUri}
              onChange={(event) => changeVoice(event.target.value)}
              disabled={!voiceSupported || voiceOptions.length === 0}
              aria-label="Pilih suara listening"
              className="input-field !min-h-11 flex-1 text-sm"
            >
              <option value="">Otomatis (audio natural bawaan)</option>
              {voiceUri && !voiceOptions.some((voice) => voice.uri === voiceUri) ? (
                <option value={voiceUri}>Suara tersimpan (tidak tersedia di perangkat ini)</option>
              ) : null}
              {voiceOptions.map((voice) => (
                <option key={voice.uri} value={voice.uri}>
                  {voice.name}
                  {voice.gender !== "unknown" ? ` · ${voice.gender === "female" ? "Wanita" : "Pria"}` : ""} (
                  {voice.lang})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={testVoice}
              disabled={!voiceSupported}
              className="btn-3d btn-white !min-h-11 !px-4 !text-xs"
            >
              <Volume2 className="h-4 w-4" /> Tes suara
            </button>
          </div>
          <p className="mt-1 text-[10px] font-semibold text-muted">
            {voiceSupported
              ? voiceOptions.length > 0
                ? "Gratis dari browser/OS. Mode otomatis memakai audio listening natural bawaan (tanpa biaya). Memilih suara tertentu memakai suara browser itu untuk semua audio; suara pria dan wanita pada dialog tetap dipilih otomatis."
                : "Belum ada suara yang termuat. Coba muat ulang halaman atau gunakan browser lain."
              : "Browser ini tidak mendukung suara bawaan."}
          </p>
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <ThemeToggle />
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-sm font-black">
          <ShieldCheck className="h-4 w-4 text-brand-shadow" /> Keamanan akun
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-muted">
          Ganti password secara berkala. Recovery code lama tetap berlaku sampai kamu melakukan reset mandiri.
        </p>

        {passwordState === "done" ? (
          <p className="mt-3 rounded-xl bg-brand-soft p-3 text-sm font-bold text-brand-shadow">
            Password berhasil diperbarui.
          </p>
        ) : null}
        {passwordError ? (
          <p className="mt-3 rounded-xl bg-coral-soft p-3 text-sm font-bold text-coral-shadow">{passwordError}</p>
        ) : null}

        <form onSubmit={submitPassword} className="mt-4 space-y-3">
          <div>
            <label htmlFor="currentPassword" className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-muted">
              Password saat ini
            </label>
            <PasswordInput
              id="currentPassword"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="newPassword" className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-muted">
                Password baru
              </label>
              <PasswordInput
                id="newPassword"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-muted">
                Ulangi password baru
              </label>
              <PasswordInput
                id="confirmPassword"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          </div>
          <button type="submit" disabled={passwordState === "saving"} className="btn-3d btn-brand w-full sm:w-auto">
            {passwordState === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {passwordState === "saving" ? "Menyimpan..." : "Ganti password"}
          </button>
        </form>
      </section>

      <button type="button" onClick={logout} disabled={logoutLoading} className="btn-3d btn-white w-full !text-coral-shadow">
        {logoutLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        {logoutLoading ? "Keluar..." : "Keluar dari akun"}
      </button>
    </div>
  );
}
