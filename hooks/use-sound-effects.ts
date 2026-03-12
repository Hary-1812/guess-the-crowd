"use client";

import { useEffect, useRef } from "react";

import type { SoundCue } from "@/lib/game/types";

function playTone(context: AudioContext, frequency: number, duration: number, gainValue: number, type: OscillatorType) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = gainValue;
  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
  oscillator.stop(context.currentTime + duration);
}

function cueSound(context: AudioContext, cue: SoundCue) {
  switch (cue) {
    case "start":
      playTone(context, 330, 0.18, 0.16, "triangle");
      playTone(context, 660, 0.28, 0.12, "sine");
      break;
    case "correct":
      playTone(context, 520, 0.12, 0.15, "triangle");
      playTone(context, 780, 0.22, 0.12, "triangle");
      break;
    case "strike":
      playTone(context, 180, 0.2, 0.18, "square");
      playTone(context, 110, 0.26, 0.14, "sawtooth");
      break;
    case "steal":
      playTone(context, 250, 0.14, 0.16, "sine");
      playTone(context, 400, 0.18, 0.12, "triangle");
      break;
    case "victory":
      playTone(context, 440, 0.16, 0.16, "triangle");
      playTone(context, 660, 0.22, 0.12, "triangle");
      playTone(context, 880, 0.3, 0.1, "sine");
      break;
    default:
      break;
  }
}

export function useSoundEffects(cue: SoundCue, nonce: number) {
  const audioRef = useRef<AudioContext | null>(null);
  const previousNonce = useRef<number | null>(null);

  useEffect(() => {
    if (previousNonce.current === nonce || cue === "none") {
      return;
    }

    previousNonce.current = nonce;

    if (typeof window === "undefined") {
      return;
    }

    if (!audioRef.current) {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) {
        return;
      }
      audioRef.current = new AudioCtor();
    }

    const context = audioRef.current;
    if (context.state === "suspended") {
      void context.resume();
    }

    cueSound(context, cue);
  }, [cue, nonce]);
}
