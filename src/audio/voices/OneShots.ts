import type { AudioEngine } from '../AudioEngine';
import type { CueSounds } from '../CueSounds';

/** A decaying envelope on a fresh gain: up to `peak` in `attack`, down over `decay`. */
function envelope(audio: AudioEngine, peak: number, attack: number, decay: number): GainNode {
  const g = audio.ctx.createGain();
  const t = audio.ctx.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setTargetAtTime(0, t + attack, decay / 4);
  return g;
}

/** A burst of noise through a filter, `seconds` long. */
function noiseBurst(
  audio: AudioEngine,
  dest: AudioNode,
  kind: 'white' | 'pink' | 'brown',
  type: BiquadFilterType,
  from: number,
  to: number,
  peak: number,
  seconds: number,
): void {
  const ctx = audio.ctx;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = audio.noiseBuffer(kind);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
  src
    .connect(f)
    .connect(envelope(audio, peak, 0.005, seconds))
    .connect(dest);
  src.start(t, Math.random());
  src.stop(t + seconds * 1.5);
}

/** A falling sine: a body's thud. */
function thud(
  audio: AudioEngine,
  dest: AudioNode,
  from: number,
  to: number,
  peak: number,
  seconds: number,
): void {
  const ctx = audio.ctx;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  osc.connect(envelope(audio, peak, 0.004, seconds)).connect(dest);
  osc.start(t);
  osc.stop(t + seconds * 1.5);
}

/**
 * A landing: a recorded thud pitched down to a car's weight over a sub
 * thump; the synthesised crunch stands in until the recording has loaded.
 */
export function playLanding(
  audio: AudioEngine,
  cues: CueSounds,
  dest: AudioNode,
  strength: number,
): void {
  thud(audio, dest, 90, 38, 0.4 + 0.5 * strength, 0.28);
  const rate = 0.5 + 0.1 * Math.random();
  if (!cues.sample('thud', { dest, volume: 0.5 + 0.5 * strength, rate }))
    noiseBurst(audio, dest, 'pink', 'lowpass', 900, 200, 0.25 + 0.4 * strength, 0.22);
}

/**
 * A collision: a recorded knock for a glancing hit, the full crash with
 * glass for a hard one, over a low thud. Synthesised crunch as the fallback.
 */
export function playImpact(
  audio: AudioEngine,
  cues: CueSounds,
  dest: AudioNode,
  strength: number,
): void {
  thud(audio, dest, 120, 45, 0.4 + 0.4 * strength, 0.25);
  const rate = 0.9 + 0.2 * Math.random();
  const played =
    strength > 0.55
      ? cues.sample('crash', { dest, volume: 0.4 + 0.6 * strength, rate })
      : cues.sample('hit', { dest, volume: 0.4 + 0.8 * strength, rate });
  if (!played) noiseBurst(audio, dest, 'pink', 'bandpass', 1400, 500, 0.35 + 0.5 * strength, 0.3);
}

/** Into a watersplash: a recorded wheel through water, or a falling whoosh of spray until it loads. */
export function playSplash(
  audio: AudioEngine,
  cues: CueSounds,
  dest: AudioNode,
  strength: number,
): void {
  if (
    cues.sample('splash', { dest, volume: 0.4 + 0.6 * strength, rate: 0.9 + 0.2 * Math.random() })
  )
    return;
  noiseBurst(audio, dest, 'white', 'bandpass', 3500, 700, 0.3 + 0.5 * strength, 0.7);
  noiseBurst(audio, dest, 'brown', 'lowpass', 600, 150, 0.4 * strength, 0.5);
}
