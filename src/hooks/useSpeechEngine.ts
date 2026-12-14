"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type SpeechSpeed = "normal" | "slow";
export type VoiceRole = "male" | "female" | "narrator";

export interface SpeechSegment {
  text: string;
  role?: VoiceRole;
  lang?: string;
  pauseAfterMs?: number;
}

function rateFor(speed: SpeechSpeed): number {
  return speed === "slow" ? 0.68 : 1;
}

function pitchFor(role: VoiceRole = "narrator"): number {
  if (role === "male") return 0.92;
  if (role === "female") return 1.08;
  return 1;
}

export function useSpeechEngine(preferredAccent = "en-US") {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const cancelledRef = useRef(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const all = window.speechSynthesis.getVoices();
      if (all.length > 0) setVoices(all);
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const accentVoices = useMemo(() => {
    const language = (voice: SpeechSynthesisVoice) => voice.lang.replace("_", "-").toLowerCase();
    const exact = voices.filter((voice) => language(voice).startsWith(preferredAccent.toLowerCase()));
    if (exact.length > 0) return exact;
    const english = voices.filter((voice) => language(voice).startsWith("en"));
    return english.length > 0 ? english : voices;
  }, [voices, preferredAccent]);

  const pickVoice = useCallback(
    (role: VoiceRole = "narrator"): SpeechSynthesisVoice | undefined => {
      if (accentVoices.length === 0) return undefined;
      if (role === "female") return accentVoices[0];
      if (role === "male") return accentVoices[1] ?? accentVoices[0];
      return accentVoices[2] ?? accentVoices[0];
    },
    [accentVoices],
  );

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
    setActiveIndex(null);
  }, [supported]);

  const speak = useCallback(
    (text: string, options?: { speed?: SpeechSpeed; role?: VoiceRole; lang?: string }) => {
      if (!supported || !text.trim()) return;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(options?.role);
      if (voice) utterance.voice = voice;
      utterance.lang = options?.lang ?? voice?.lang ?? preferredAccent;
      utterance.rate = rateFor(options?.speed ?? "normal");
      utterance.pitch = pitchFor(options?.role);
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [pickVoice, preferredAccent, supported],
  );

  /**
   * Queues every segment synchronously. This is intentionally not an
   * utterance-per-await loop: iOS Safari only reliably accepts utterances
   * queued from within the original user gesture.
   */
  const speakSequence = useCallback(
    (segments: SpeechSegment[], options?: { speed?: SpeechSpeed; onSegment?: (index: number) => void }) => {
      if (!supported || segments.length === 0) return;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;
      setSpeaking(true);
      setActiveIndex(0);
      segments.forEach((segment, index) => {
        const utterance = new SpeechSynthesisUtterance(segment.text);
        const role = segment.role ?? "narrator";
        const voice = pickVoice(role);
        if (voice) utterance.voice = voice;
        utterance.lang = segment.lang ?? voice?.lang ?? preferredAccent;
        utterance.rate = rateFor(options?.speed ?? "normal");
        utterance.pitch = pitchFor(role);
        utterance.onstart = () => {
          if (cancelledRef.current) return;
          setActiveIndex(index);
          options?.onSegment?.(index);
        };
        const finish = () => {
          if (cancelledRef.current) return;
          if (index === segments.length - 1) {
            setSpeaking(false);
            setActiveIndex(null);
          }
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
      });
    },
    [pickVoice, preferredAccent, supported],
  );

  return { supported, speaking, activeIndex, voices: accentVoices, speak, speakSequence, cancel };
}
