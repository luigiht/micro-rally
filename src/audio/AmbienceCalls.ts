import type { CallKind } from '@/game/audio/AmbienceProfiles';
import type { AudioEngine } from './AudioEngine';
import type { CueSounds } from './CueSounds';

interface ToneSpec {
  type: OscillatorType;
  /** [seconds from the start, Hz] glide points; the first sets the start pitch. */
  pitch: readonly (readonly [number, number])[];
  seconds: number;
  peak: number;
  /** Optional band-pass centre and Q (a formant). */
  band?: readonly [number, number];
  /** Vibrato rate (Hz) and depth (Hz). */
  vibrato?: readonly [number, number];
  /** Amplitude-modulation rate in Hz (a buzz or a trill). */
  trill?: number;
}

/** One synthesised note at `at` seconds from now into `dest`. */
function tone(audio: AudioEngine, dest: AudioNode, at: number, s: ToneSpec): void {
  const ctx = audio.ctx;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = s.type;
  osc.frequency.setValueAtTime(s.pitch[0]![1], t);
  for (const [dt, hz] of s.pitch.slice(1)) osc.frequency.linearRampToValueAtTime(hz, t + dt);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(s.peak, t + Math.min(0.02, s.seconds / 4));
  env.gain.setValueAtTime(s.peak, t + s.seconds * 0.6);
  env.gain.linearRampToValueAtTime(0, t + s.seconds);
  let node: AudioNode = osc;
  if (s.band) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = s.band[0];
    f.Q.value = s.band[1];
    node = node.connect(f);
  }
  const stops: OscillatorNode[] = [osc];
  if (s.vibrato) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = s.vibrato[0];
    const depth = ctx.createGain();
    depth.gain.value = s.vibrato[1];
    lfo.connect(depth).connect(osc.frequency);
    stops.push(lfo);
  }
  if (s.trill) {
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = s.trill;
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth).connect(am.gain);
    node = node.connect(am);
    stops.push(lfo);
  }
  node.connect(env).connect(dest);
  for (const o of stops) {
    o.start(t);
    o.stop(t + s.seconds + 0.05);
  }
}

/** A filtered noise burst at `at` seconds from now. */
function hiss(
  audio: AudioEngine,
  dest: AudioNode,
  at: number,
  kind: 'white' | 'pink' | 'brown',
  band: number,
  q: number,
  peak: number,
  seconds: number,
  attack = 0.005,
): void {
  const ctx = audio.ctx;
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = audio.noiseBuffer(kind);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = band;
  f.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(peak, t + attack);
  env.gain.setTargetAtTime(0, t + attack, Math.max(0.005, (seconds - attack) / 4));
  src.connect(f).connect(env).connect(dest);
  src.start(t, Math.random());
  src.stop(t + seconds + 0.1);
}

const r = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Plays one `kind` call into `dest` at `level`: thunder is a CC0 recording
 * at a random pitch (a synthesised rumble until it loads), a tram's bell a
 * pair of sine dings.
 */
export function playCall(
  audio: AudioEngine,
  cues: CueSounds,
  dest: AudioNode,
  kind: CallKind,
  level: number,
): void {
  if (kind === 'thunder') {
    if (cues.sample('thunder', { dest, volume: level, rate: r(0.8, 1.1) })) return;
    hiss(audio, dest, 0, 'brown', 120, 0.7, level * 0.9, 4, 0.4);
    hiss(audio, dest, 0.1, 'pink', 300, 1, level * 0.3, 2.5, 0.2);
    return;
  }
  for (let i = 0; i < 2; i++) {
    tone(audio, dest, i * 0.25, {
      type: 'sine',
      pitch: [[0, 1250]],
      seconds: 0.6,
      peak: level * 0.2,
    });
    tone(audio, dest, i * 0.25, {
      type: 'sine',
      pitch: [[0, 2510]],
      seconds: 0.4,
      peak: level * 0.08,
    });
  }
}

/** A crowd's cheer: a swell of voices and a whistle or two. */
export function playCheer(audio: AudioEngine, dest: AudioNode, level: number): void {
  hiss(audio, dest, 0, 'pink', 1100, 0.9, level * 0.6, 2.2, 0.25);
  hiss(audio, dest, 0.05, 'white', 2400, 1.5, level * 0.2, 1.6, 0.2);
  const n = 1 + Math.floor(Math.random() * 2);
  for (let i = 0; i < n; i++)
    tone(audio, dest, r(0.1, 0.8), {
      type: 'sine',
      pitch: [
        [0, 2200],
        [0.15, 2900],
        [0.45, 2700],
      ],
      seconds: 0.5,
      peak: level * 0.12,
    });
}
