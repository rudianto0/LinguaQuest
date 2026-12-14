"use client";

import { useCallback, useEffect, useRef } from "react";

type Tone = "correct" | "wrong" | "levelUp" | "tap";

export function useSoundEffects(enabled = true) {
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!contextRef.current) {
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return null;
      contextRef.current = new Context();
    }
    if (contextRef.current.state === "suspended") void contextRef.current.resume();
    return contextRef.current;
  }, []);

  const playNote = useCallback(
    (context: AudioContext, frequency: number, start: number, duration: number, type: OscillatorType, volume = 0.12) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime + start);
      gain.gain.setValueAtTime(0, context.currentTime + start);
      gain.gain.linearRampToValueAtTime(volume, context.currentTime + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + start);
      oscillator.stop(context.currentTime + start + duration + 0.02);
    },
    [],
  );

  useEffect(() => {
    return () => {
      void contextRef.current?.close();
      contextRef.current = null;
    };
  }, []);

  const playCorrect = useCallback(() => {
    if (!enabled) return;
    const context = getContext();
    if (!context) return;
    playNote(context, 659.25, 0, 0.12, "sine");
    playNote(context, 880, 0.1, 0.18, "sine");
  }, [enabled, getContext, playNote]);

  const playWrong = useCallback(() => {
    if (!enabled) return;
    const context = getContext();
    if (!context) return;
    playNote(context, 196, 0, 0.16, "square", 0.08);
    playNote(context, 146.83, 0.12, 0.2, "square", 0.07);
  }, [enabled, getContext, playNote]);

  const playFanfare = useCallback(() => {
    if (!enabled) return;
    const context = getContext();
    if (!context) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((note, index) => playNote(context, note, index * 0.12, 0.24, "triangle", 0.13));
  }, [enabled, getContext, playNote]);

  const playTap = useCallback(() => {
    if (!enabled) return;
    const context = getContext();
    if (!context) return;
    playNote(context, 440, 0, 0.05, "sine", 0.05);
  }, [enabled, getContext, playNote]);

  const play = useCallback(
    (tone: Tone) => {
      if (tone === "correct") playCorrect();
      else if (tone === "wrong") playWrong();
      else if (tone === "levelUp") playFanfare();
      else playTap();
    },
    [playCorrect, playFanfare, playTap, playWrong],
  );

  return { playCorrect, playWrong, playFanfare, playTap, play };
}
