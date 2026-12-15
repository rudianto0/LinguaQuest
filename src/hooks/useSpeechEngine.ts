"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audioFileUrl, speechAudioKey } from "@/lib/speech/audio";
import {
  pickVoiceForRole,
  rankEnglishVoices,
  readPreferredVoiceURI,
  type VoiceRole,
} from "@/lib/speech/voices";

export type SpeechSpeed = "normal" | "slow";
export type { VoiceRole };

export interface SpeechSegment {
  text: string;
  role?: VoiceRole;
  lang?: string;
  pauseAfterMs?: number;
}

const SLOW_RATE = 0.68;
const SEQUENCE_SLOW_RATE = 0.72;

function rateFor(speed: SpeechSpeed): number {
  return speed === "slow" ? SLOW_RATE : 1;
}

let audioManifestPromise: Promise<Record<string, string> | null> | null = null;

/** Loads the pre-generated audio manifest once per page; missing manifest = Web Speech only. */
function loadAudioManifest(): Promise<Record<string, string> | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!audioManifestPromise) {
    audioManifestPromise = fetch("/audio/manifest.json", { cache: "force-cache" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (data && typeof data === "object" && "files" in data) {
          const files = (data as { files?: unknown }).files;
          if (files && typeof files === "object") return files as Record<string, string>;
        }
        return null;
      })
      .catch(() => null);
  }
  return audioManifestPromise;
}

export function useSpeechEngine(preferredAccent = "en-US") {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const cancelledRef = useRef(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const accentRef = useRef(preferredAccent);
  accentRef.current = preferredAccent;
  const manifestRef = useRef<Record<string, string> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioTokenRef = useRef(0);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const load = () => {
      const all = synth.getVoices();
      if (all.length > 0) {
        voicesRef.current = all;
        setVoices(all);
      }
      return all;
    };
    load();
    synth.addEventListener?.("voiceschanged", load);
    // Some browsers populate voices asynchronously without firing the event reliably.
    const firstRetry = window.setTimeout(load, 400);
    const secondRetry = window.setTimeout(load, 1200);
    return () => {
      synth.removeEventListener?.("voiceschanged", load);
      window.clearTimeout(firstRetry);
      window.clearTimeout(secondRetry);
      synth.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [supported]);

  useEffect(() => {
    let active = true;
    void loadAudioManifest().then((files) => {
      if (active && files) manifestRef.current = files;
    });
    return () => {
      active = false;
    };
  }, []);

  const currentVoices = useCallback((): SpeechSynthesisVoice[] => {
    if (voicesRef.current.length > 0) return voicesRef.current;
    if (!supported) return [];
    const live = window.speechSynthesis.getVoices();
    if (live.length > 0) voicesRef.current = live;
    return live;
  }, [supported]);

  const ensureAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "auto";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.onended = null;
    audio.onerror = null;
    audio.onplaying = null;
    audio.onloadedmetadata = null;
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore: some browsers throw when seeking an unloaded element.
    }
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    audioTokenRef.current += 1;
    stopAudio();
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
    setActiveIndex(null);
  }, [stopAudio, supported]);

  const speakSynthesis = useCallback(
    (text: string, options?: { speed?: SpeechSpeed; role?: VoiceRole; lang?: string }) => {
      window.speechSynthesis.cancel();
      audioTokenRef.current += 1;
      stopAudio();
      cancelledRef.current = false;
      const utterance = new SpeechSynthesisUtterance(text);
      const role = options?.role ?? "narrator";
      const pick = pickVoiceForRole(currentVoices(), role, accentRef.current, readPreferredVoiceURI());
      if (pick.voice) utterance.voice = pick.voice;
      utterance.lang = options?.lang ?? pick.voice?.lang ?? accentRef.current;
      utterance.rate = rateFor(options?.speed ?? "normal");
      utterance.pitch = pick.pitch;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [currentVoices, stopAudio],
  );

  const playStaticSingle = useCallback(
    (url: string, options: { speed?: SpeechSpeed } | undefined, onFail: () => void): boolean => {
      try {
        window.speechSynthesis.cancel();
        const token = (audioTokenRef.current += 1);
        stopAudio();
        cancelledRef.current = false;
        const audio = ensureAudio();
        const rate = rateFor(options?.speed ?? "normal");
        audio.src = url;
        audio.playbackRate = rate;
        audio.onloadedmetadata = () => {
          audio.playbackRate = rate;
        };
        audio.onplaying = () => {
          if (token !== audioTokenRef.current) return;
          setSpeaking(true);
        };
        audio.onended = () => {
          if (token !== audioTokenRef.current) return;
          setSpeaking(false);
        };
        audio.onerror = () => {
          if (token !== audioTokenRef.current) return;
          onFail();
        };
        setActiveIndex(null);
        setSpeaking(true);
        void audio.play().catch(() => {
          if (token === audioTokenRef.current) onFail();
        });
        return true;
      } catch {
        return false;
      }
    },
    [ensureAudio, stopAudio],
  );

  const speak = useCallback(
    (text: string, options?: { speed?: SpeechSpeed; role?: VoiceRole; lang?: string }) => {
      if (!supported || !text.trim()) return;
      // An explicit voice choice always wins; otherwise prefer the pre-generated natural audio.
      const files = manifestRef.current;
      const file = readPreferredVoiceURI()
        ? undefined
        : files?.[speechAudioKey(text, options?.role ?? "narrator")];
      if (file) {
        const played = playStaticSingle(audioFileUrl(file), options, () => {
          audioTokenRef.current += 1;
          stopAudio();
          speakSynthesis(text, options);
        });
        if (played) return;
      }
      speakSynthesis(text, options);
    },
    [playStaticSingle, speakSynthesis, stopAudio, supported],
  );

  const speakSequenceSynthesis = useCallback(
    (
      segments: SpeechSegment[],
      options: { speed?: SpeechSpeed; onSegment?: (index: number) => void } | undefined,
      startIndex: number,
    ) => {
      window.speechSynthesis.cancel();
      cancelledRef.current = false;
      setSpeaking(true);
      setActiveIndex(startIndex);
      const voices = currentVoices();
      const accent = accentRef.current;
      const preferredVoice = readPreferredVoiceURI();
      segments.forEach((segment, offset) => {
        const index = startIndex + offset;
        const utterance = new SpeechSynthesisUtterance(segment.text);
        const role = segment.role ?? "narrator";
        const pick = pickVoiceForRole(voices, role, accent, preferredVoice);
        if (pick.voice) utterance.voice = pick.voice;
        utterance.lang = segment.lang ?? pick.voice?.lang ?? accent;
        utterance.rate = rateFor(options?.speed ?? "normal");
        utterance.pitch = pick.pitch;
        utterance.onstart = () => {
          if (cancelledRef.current) return;
          setActiveIndex(index);
          options?.onSegment?.(index);
        };
        const finish = () => {
          if (cancelledRef.current) return;
          if (offset === segments.length - 1) {
            setSpeaking(false);
            setActiveIndex(null);
          }
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
      });
    },
    [currentVoices],
  );

  const speakSequence = useCallback(
    (
      segments: SpeechSegment[],
      options?: { speed?: SpeechSpeed; onSegment?: (index: number) => void },
    ) => {
      if (!supported || segments.length === 0) return;

      const files = manifestRef.current;
      let urls: string[] | null = null;
      if (!readPreferredVoiceURI() && files) {
        const candidates: string[] = [];
        let complete = true;
        for (const segment of segments) {
          const file = files[speechAudioKey(segment.text, segment.role ?? "narrator")];
          if (!file) {
            complete = false;
            break;
          }
          candidates.push(audioFileUrl(file));
        }
        if (complete) urls = candidates;
      }

      if (!urls) {
        audioTokenRef.current += 1;
        stopAudio();
        speakSequenceSynthesis(segments, options, 0);
        return;
      }

      const urlsToPlay = urls;
      window.speechSynthesis.cancel();
      audioTokenRef.current += 1;
      stopAudio();
      cancelledRef.current = false;
      const token = audioTokenRef.current;
      const rate = options?.speed === "slow" ? SEQUENCE_SLOW_RATE : 1;
      const audio = ensureAudio();
      setSpeaking(true);
      setActiveIndex(0);

      const playAt = (index: number) => {
        if (cancelledRef.current || token !== audioTokenRef.current) return;
        if (index >= urlsToPlay.length) {
          setSpeaking(false);
          setActiveIndex(null);
          return;
        }
        audio.src = urlsToPlay[index] as string;
        audio.playbackRate = rate;
        audio.onloadedmetadata = () => {
          audio.playbackRate = rate;
        };
        audio.onplaying = () => {
          if (cancelledRef.current || token !== audioTokenRef.current) return;
          setActiveIndex(index);
          options?.onSegment?.(index);
        };
        audio.onended = () => {
          if (cancelledRef.current || token !== audioTokenRef.current) return;
          playAt(index + 1);
        };
        const fail = () => {
          if (cancelledRef.current || token !== audioTokenRef.current) return;
          audioTokenRef.current += 1;
          stopAudio();
          // Broken asset: continue the remaining lines with speech synthesis.
          speakSequenceSynthesis(segments.slice(index), options, index);
        };
        audio.onerror = fail;
        void audio.play().catch(fail);
      };

      playAt(0);
    },
    [ensureAudio, speakSequenceSynthesis, stopAudio, supported],
  );

  const rankedVoices = rankEnglishVoices(voices, preferredAccent);

  return {
    supported,
    speaking,
    activeIndex,
    voices: rankedVoices,
    speak,
    speakSequence,
    cancel,
  };
}
