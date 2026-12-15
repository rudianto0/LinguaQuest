"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getListeningPauseMs, LISTENING_LEVEL_CONFIG } from "@/lib/listening";
import {
  pickVoiceForRole,
  readPreferredVoiceURI,
  type VoiceRole,
} from "@/lib/speech/voices";
import type { ListeningFormat, ListeningLevel, ListeningLine } from "@/types/listening";

export interface UseListeningPlayerOptions {
  lines: ListeningLine[];
  level: ListeningLevel;
  format: ListeningFormat;
  defaultRate: number;
  /** Optional pre-rendered session audio. When null/missing, Web Speech API is used. */
  audioUrl?: string | null;
}

function roleForLine(line: ListeningLine, format: ListeningFormat): VoiceRole {
  if (format === "story") return "narrator";
  return line.genderHint === "female" ? "female" : "male";
}

export function useListeningPlayer({
  lines,
  level,
  format,
  defaultRate,
  audioUrl,
}: UseListeningPlayerOptions) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [speedOverride, setSpeedOverrideState] = useState<number | null>(null);

  const rate = speedOverride ?? defaultRate;
  const rateRef = useRef(rate);
  const linesRef = useRef(lines);
  const levelRef = useRef(level);
  const formatRef = useRef(format);
  const audioUrlRef = useRef(audioUrl ?? null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const tokenRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentIndexRef = useRef(0);
  const pendingNextIndexRef = useRef<number | null>(null);
  const pausedPendingIndexRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const pausedRef = useRef(false);

  linesRef.current = lines;
  levelRef.current = level;
  formatRef.current = format;
  audioUrlRef.current = audioUrl ?? null;
  rateRef.current = rate;

  const supported = useMemo(() => {
    if (typeof window === "undefined") return true;
    return Boolean(audioUrl) || "speechSynthesis" in window;
  }, [audioUrl]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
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
    const firstRetry = window.setTimeout(load, 400);
    const secondRetry = window.setTimeout(load, 1200);
    return () => {
      synth.removeEventListener?.("voiceschanged", load);
      window.clearTimeout(firstRetry);
      window.clearTimeout(secondRetry);
    };
  }, []);

  const getVoices = useCallback((): SpeechSynthesisVoice[] => {
    if (voicesRef.current.length > 0) return voicesRef.current;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    const live = window.speechSynthesis.getVoices();
    if (live.length > 0) voicesRef.current = live;
    return live;
  }, []);

  const setStates = useCallback((playing: boolean, paused: boolean) => {
    playingRef.current = playing;
    pausedRef.current = paused;
    setIsPlaying(playing);
    setIsPaused(paused);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingNextIndexRef.current = null;
  }, []);

  const cancelCurrent = useCallback(() => {
    tokenRef.current += 1;
    clearTimer();
    pausedPendingIndexRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore: seeking an unloaded audio element can throw.
      }
    }
    utteranceRef.current = null;
  }, [clearTimer]);

  const finish = useCallback(
    (token: number) => {
      if (token !== tokenRef.current) return;
      currentIndexRef.current = 0;
      pendingNextIndexRef.current = null;
      utteranceRef.current = null;
      setActiveIndex(null);
      setStates(false, false);
    },
    [setStates],
  );

  const ensureAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "auto";
      audioRef.current = audio;
    }
    if (audioUrlRef.current) {
      const expected = audioUrlRef.current;
      if (!audioRef.current.src.endsWith(expected)) audioRef.current.src = expected;
    }
    return audioRef.current;
  }, []);

  const speakLine = useCallback(
    (index: number, token: number, continueQueue: boolean) => {
      if (token !== tokenRef.current) return;
      const list = linesRef.current;
      const line = list[index];
      if (!line) {
        finish(token);
        return;
      }
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        finish(token);
        return;
      }

      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(line.text);
      const role = roleForLine(line, formatRef.current);
      const accent =
        line.accentHint ??
        LISTENING_LEVEL_CONFIG[levelRef.current].defaultAccent ??
        "en-US";
      const pick = pickVoiceForRole(getVoices(), role, accent, readPreferredVoiceURI());
      if (pick.voice) utterance.voice = pick.voice;
      utterance.lang = pick.voice?.lang ?? accent;
      utterance.rate = rateRef.current;
      if (formatRef.current === "conversation") {
        utterance.pitch = line.genderHint === "female" ? 1.08 : 0.92;
      } else {
        utterance.pitch = pick.pitch;
      }

      currentIndexRef.current = index;
      setActiveIndex(index);
      utteranceRef.current = utterance;

      utterance.onstart = () => {
        if (token !== tokenRef.current) return;
        setActiveIndex(index);
      };

      utterance.onend = () => {
        if (token !== tokenRef.current) return;
        if (!continueQueue) {
          finish(token);
          return;
        }
        const nextIndex = index + 1;
        if (nextIndex >= linesRef.current.length) {
          finish(token);
          return;
        }
        pendingNextIndexRef.current = nextIndex;
        const pauseMs = getListeningPauseMs(levelRef.current);
        timerRef.current = window.setTimeout(() => {
          if (token !== tokenRef.current) return;
          pendingNextIndexRef.current = null;
          timerRef.current = null;
          speakLine(nextIndex, token, true);
        }, pauseMs);
      };

      utterance.onerror = () => {
        if (token !== tokenRef.current) return;
        finish(token);
      };

      synth.speak(utterance);
    },
    [finish, getVoices],
  );

  const startQueue = useCallback(
    (startIndex: number) => {
      if (!supported) return;
      cancelCurrent();
      const token = tokenRef.current;
      pausedPendingIndexRef.current = null;
      setStates(true, false);

      if (audioUrlRef.current) {
        const audio = ensureAudio();
        audio.playbackRate = rateRef.current;
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore.
        }
        audio.onloadedmetadata = () => {
          audio.playbackRate = rateRef.current;
        };
        audio.onended = () => {
          if (token !== tokenRef.current) return;
          finish(token);
        };
        audio.onerror = () => {
          if (token !== tokenRef.current) return;
          finish(token);
        };
        setActiveIndex(0);
        void audio.play().catch(() => {
          if (token === tokenRef.current) finish(token);
        });
        return;
      }

      speakLine(startIndex, token, true);
    },
    [cancelCurrent, ensureAudio, finish, setStates, speakLine, supported],
  );

  const play = useCallback(() => {
    if (!supported) return;
    if (pausedRef.current) {
      if (audioUrlRef.current) {
        const audio = ensureAudio();
        audio.playbackRate = rateRef.current;
        void audio.play().catch(() => finish(tokenRef.current));
        setStates(true, false);
        return;
      }
      const pendingIndex = pausedPendingIndexRef.current;
      pausedPendingIndexRef.current = null;
      if (pendingIndex !== null) {
        setStates(true, false);
        speakLine(pendingIndex, tokenRef.current, true);
        return;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.resume();
      }
      setStates(true, false);
      return;
    }
    if (playingRef.current) return;
    const startIndex =
      currentIndexRef.current > 0 && currentIndexRef.current < linesRef.current.length
        ? currentIndexRef.current
        : 0;
    startQueue(startIndex);
  }, [ensureAudio, finish, setStates, speakLine, startQueue, supported]);

  const pause = useCallback(() => {
    if (!playingRef.current || pausedRef.current) return;
    if (audioUrlRef.current) {
      audioRef.current?.pause();
      setStates(false, true);
      return;
    }
    if (pendingNextIndexRef.current !== null) {
      pausedPendingIndexRef.current = pendingNextIndexRef.current;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pendingNextIndexRef.current = null;
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
    }
    setStates(false, true);
  }, [setStates]);

  const toggle = useCallback(() => {
    if (playingRef.current) pause();
    else play();
  }, [pause, play]);

  const stop = useCallback(() => {
    cancelCurrent();
    currentIndexRef.current = 0;
    setActiveIndex(null);
    setStates(false, false);
  }, [cancelCurrent, setStates]);

  const restart = useCallback(() => {
    if (!supported) return;
    currentIndexRef.current = 0;
    startQueue(0);
  }, [startQueue, supported]);

  const playLine = useCallback(
    (index: number) => {
      if (!supported) return;
      if (index < 0 || index >= linesRef.current.length) return;
      cancelCurrent();
      const token = tokenRef.current;
      pausedPendingIndexRef.current = null;
      setStates(true, false);
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        // Audio-only sessions fall back to playing the full file from the start.
        if (audioUrlRef.current) startQueue(0);
        else finish(token);
        return;
      }
      speakLine(index, token, false);
    },
    [cancelCurrent, finish, setStates, speakLine, startQueue, supported],
  );

  const setSpeedOverride = useCallback((value: number | null) => {
    setSpeedOverrideState(value);
    rateRef.current = value ?? defaultRate;
    if (audioRef.current && audioRef.current.src) {
      audioRef.current.playbackRate = rateRef.current;
    }
  }, [defaultRate]);

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      clearTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [clearTimer]);

  return {
    supported,
    isPlaying,
    isPaused,
    activeIndex,
    rate,
    speedOverride,
    setSpeedOverride,
    play,
    pause,
    toggle,
    stop,
    restart,
    playLine,
    voices,
  };
}
