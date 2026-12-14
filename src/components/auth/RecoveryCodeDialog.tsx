"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, ShieldAlert } from "lucide-react";
import { Modal } from "../ui/Modal";

export function RecoveryCodeDialog({
  open,
  code,
  title = "Simpan Recovery Code kamu",
  description = "Kode ini hanya ditampilkan sekali. Gunakan untuk mereset password jika kamu lupa. Jangan bagikan ke siapa pun.",
  confirmLabel = "Saya sudah menyimpan kode ini",
  onConfirm,
}: {
  open: boolean;
  code: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [checked, setChecked] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal open={open} dismissible={false} title={title}>
      <div className="rounded-2xl bg-gold-soft p-4">
        <p className="flex items-start gap-2 text-sm font-semibold leading-relaxed text-[#7a5c00]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {description}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-dashed border-gold/60 bg-white p-3">
        <KeyRound className="ml-1 h-5 w-5 shrink-0 text-gold-shadow" />
        <code className="flex-1 select-all text-center text-xl font-black tracking-[0.18em] text-ink">{code}</code>
        <button
          type="button"
          onClick={copy}
          className="btn-3d btn-white !min-h-10 !px-3 !text-[11px]"
          aria-label="Salin recovery code"
        >
          {copied ? <Check className="h-4 w-4 text-brand" /> : <Copy className="h-4 w-4" />}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-muted">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#58CC02]"
        />
        Saya sudah mencatat kode ini di tempat aman dan memahami bahwa kode tidak dapat dilihat lagi.
      </label>

      <button type="button" disabled={!checked} onClick={onConfirm} className="btn-3d btn-brand mt-4 w-full">
        {confirmLabel}
      </button>
    </Modal>
  );
}
