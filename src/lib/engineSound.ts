"use client";

/**
 * A tiny synthesized "engine rev + gear shift" sound for the car/gear intro.
 * Generated entirely with the Web Audio API (oscillators + filters) — no
 * audio file to ship, nothing to license, and it still lines up with the
 * ~1.8s car-driving-in animation.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

function rev(audioCtx: AudioContext, start: number, from: number, to: number, duration: number, peak: number) {
  const osc = audioCtx.createOscillator();
  osc.type = "sawtooth";
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(800, start);
  filter.frequency.exponentialRampToValueAtTime(2400, start + duration);

  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + duration * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function clunk(audioCtx: AudioContext, start: number) {
  const osc = audioCtx.createOscillator();
  osc.type = "square";
  const gain = audioCtx.createGain();
  osc.frequency.setValueAtTime(95, start);
  osc.frequency.exponentialRampToValueAtTime(38, start + 0.12);
  gain.gain.setValueAtTime(0.22, start);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.18);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + 0.2);
}

/** Plays once: a rev up, a gear-shift clunk, then a second rev — timed to the car's drive-in. */
export function playEngineIntro(): boolean {
  const audioCtx = getCtx();
  if (!audioCtx) return false;
  try {
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const now = audioCtx.currentTime + 0.02;
    rev(audioCtx, now, 55, 210, 1.5, 0.16);
    clunk(audioCtx, now + 1.55);
    rev(audioCtx, now + 1.65, 120, 250, 1.1, 0.14);
    return true;
  } catch {
    return false;
  }
}

export function soundPreference(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem("gears2auto_sound") === "on";
}

export function setSoundPreference(on: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("gears2auto_sound", on ? "on" : "off");
}
