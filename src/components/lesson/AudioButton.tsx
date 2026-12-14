"use client";

import { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Volume2 } from "lucide-react";
import { useSpeechEngine, type SpeechSpeed, type VoiceRole } from "@/hooks/useSpeechEngine";
import { cn } from "@/lib/cn";

const AUDIO_TEXT = {
  id: {
    stop: "Berhenti",
    play: "Putar audio",
    slow: "Lambat 0.68x",
    listen: "Dengarkan",
    unsupported: "Audio tidak didukung",
    unsupportedTitle: "Browser ini tidak mendukung Web Speech API",
    slowPlay: "Putar lambat",
  },
  en: {
    stop: "Stop",
    play: "Play audio",
    slow: "Slow 0.68x",
    listen: "Listen",
    unsupported: "Audio not supported",
    unsupportedTitle: "This browser does not support the Web Speech API",
    slowPlay: "Play slowly",
  },
} as const;

export function AudioButton({
  text,
  audioUrl,
  accent,
  role = "narrator",
  speed = "normal",
  label,
  slowLabel,
  iconOnly = false,
  variant = "sky",
  disabled = false,
  uiLocale = "id",
  onPlay,
}: {
  text: string;
  audioUrl?: string | null;
  accent?: string;
  role?: VoiceRole;
  speed?: SpeechSpeed;
  label?: string;
  slowLabel?: string;
  iconOnly?: boolean;
  variant?: "sky" | "white" | "brand";
  disabled?: boolean;
  uiLocale?: "id" | "en";
  onPlay?: () => void;
}) {
  const { speak, speaking, supported, cancel } = useSpeechEngine(accent);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingFile, setPlayingFile] = useState(false);
  const usesFile = Boolean(audioUrl);
  const copy = AUDIO_TEXT[uiLocale];

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const playFile = () => {
    if (!audioUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setPlayingFile(false);
      audioRef.current.onerror = () => setPlayingFile(false);
    }
    const audio = audioRef.current;
    audio.playbackRate = speed === "slow" ? 0.68 : 1;
    audio.currentTime = 0;
    setPlayingFile(true);
    void audio.play().catch(() => setPlayingFile(false));
    onPlay?.();
  };

  if (!supported && !usesFile) {
    return (
      <span className="chip bg-slate-100 text-muted" title={copy.unsupportedTitle}>
        <Volume2 className="h-3.5 w-3.5" /> {copy.unsupported}
      </span>
    );
  }

  const active = speaking || playingFile;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (usesFile) {
          if (playingFile) {
            audioRef.current?.pause();
            setPlayingFile(false);
            return;
          }
          playFile();
          return;
        }
        if (speaking) {
          cancel();
          return;
        }
        speak(text, { speed, role });
        onPlay?.();
      }}
      className={cn(
        "btn-3d !normal-case !tracking-normal",
        variant === "sky" && "btn-sky",
        variant === "white" && "btn-white",
        variant === "brand" && "btn-brand",
        iconOnly ? "!min-h-11 !w-11 !p-0" : "!min-h-11 !px-3 !text-xs",
        active && "animate-pulse",
      )}
      aria-label={label ?? (speed === "slow" ? slowLabel ?? copy.slowPlay : copy.play)}
      title={label ?? copy.play}
    >
      {active ? (
        <Pause className="h-4 w-4" />
      ) : speed === "slow" ? (
        <Headphones className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
      {iconOnly ? null : (
        <span>{active ? copy.stop : label ?? (speed === "slow" ? slowLabel ?? copy.slow : copy.listen)}</span>
      )}
    </button>
  );
}
