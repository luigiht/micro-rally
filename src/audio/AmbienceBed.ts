import {
  nextCallDelay,
  type AmbienceProfile,
  type Bed,
  type BedKind,
  type Recording,
} from '@/game/audio/AmbienceProfiles';
import type { AudioEngine } from './AudioEngine';
import { playCall } from './AmbienceCalls';
import type { CueSounds } from './CueSounds';
import { loadRecording } from './RecordingLoader';

/** Crossfade from the synthesised bed to its recording, seconds (time constant). */
const RECORDING_FADE = 0.7;

interface BedRecipe {
  noise: 'white' | 'pink' | 'brown';
  filter: BiquadFilterType;
  hz: number;
  q: number;
  /** Slow swell: LFO rate (Hz) and depth as a share of the level. */
  swell?: readonly [number, number];
  /** Fast amplitude modulation (an insect buzz), Hz. */
  buzz?: number;
  /** A mains hum alongside, Hz. */
  hum?: number;
}

const BEDS: Readonly<Record<BedKind, BedRecipe>> = {
  wind: { noise: 'pink', filter: 'lowpass', hz: 480, q: 0.7, swell: [0.07, 0.4] },
  gusts: { noise: 'pink', filter: 'bandpass', hz: 650, q: 0.8, swell: [0.13, 0.75] },
  leaves: { noise: 'white', filter: 'highpass', hz: 2600, q: 0.5, swell: [0.3, 0.55] },
  surf: { noise: 'pink', filter: 'lowpass', hz: 850, q: 0.6, swell: [0.11, 0.85] },
  lapping: { noise: 'brown', filter: 'bandpass', hz: 420, q: 1.2, swell: [0.45, 0.6] },
  rain: { noise: 'white', filter: 'bandpass', hz: 3200, q: 0.4 },
  cityHum: { noise: 'brown', filter: 'lowpass', hz: 240, q: 0.7, swell: [0.05, 0.25] },
  hum: { noise: 'brown', filter: 'lowpass', hz: 180, q: 0.7, hum: 50 },
  insects: { noise: 'white', filter: 'bandpass', hz: 5600, q: 7, buzz: 28, swell: [0.2, 0.5] },
};

/**
 * A stage's ambience: its beds (shaped noise loops with slow swells: wind,
 * surf, leaves, rain, the city's hum) and its calls (a tram's bell, thunder)
 * dropped at random round the listener, all on the ambience bus, with the
 * stage's CC0 field recordings looping over them once they load
 * (`recordings`). Built from `ambienceFor`'s profile.
 */
export class AmbienceBed {
  private readonly out: GainNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly nodes: AudioNode[] = [];
  private readonly timers: number[];
  private readonly panners: StereoPannerNode[];
  /** Each synthesised bed's fader, so a recording can take its place. */
  private readonly faders = new Map<BedKind, GainNode>();
  private disposed = false;

  constructor(
    private readonly audio: AudioEngine,
    private readonly profile: AmbienceProfile,
    private readonly cues: CueSounds,
  ) {
    const ctx = audio.ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(audio.drive.ambience);
    audio.set(this.out.gain, 1, 1.2);
    for (const b of profile.beds) this.buildBed(b);
    this.timers = profile.calls.map((c) => nextCallDelay(c.perMinute, Math.random()) * 0.5);
    this.panners = profile.calls.map(() => {
      const p = ctx.createStereoPanner();
      p.connect(this.out);
      return p;
    });
    for (const r of profile.recordings) void this.addRecording(r);
  }

  /** Loop `r` once it has loaded, fading it in over the bed it replaces. */
  private async addRecording(r: Recording): Promise<void> {
    const buffer = await loadRecording(this.audio, r.id);
    if (!buffer || this.disposed) return;
    const ctx = this.audio.ctx;
    const t = ctx.currentTime;
    const src = this.audio.loop(buffer, 1, Math.random() * buffer.duration);
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(r.level, t, RECORDING_FADE);
    src.connect(g).connect(this.out);
    this.sources.push(src);
    this.nodes.push(g);
    if (r.replaces) this.faders.get(r.replaces)?.gain.setTargetAtTime(0, t, RECORDING_FADE);
  }

  private buildBed(bed: Bed): void {
    const ctx = this.audio.ctx;
    const r = BEDS[bed.kind];
    const fader = ctx.createGain();
    fader.connect(this.out);
    this.faders.set(bed.kind, fader);
    this.nodes.push(fader);
    const src = this.audio.loop(
      this.audio.noiseBuffer(r.noise),
      0.9 + Math.random() * 0.2,
      Math.random() * 2,
    );
    const f = ctx.createBiquadFilter();
    f.type = r.filter;
    f.frequency.value = r.hz;
    f.Q.value = r.q;
    const gain = ctx.createGain();
    gain.gain.value = bed.level * (r.swell ? 1 - r.swell[1] / 2 : 1);
    src.connect(f).connect(gain).connect(fader);
    this.sources.push(src);
    this.nodes.push(f, gain);
    if (r.swell)
      this.lfo(r.swell[0] * (0.8 + Math.random() * 0.4), (bed.level * r.swell[1]) / 2, gain.gain);
    if (r.buzz) {
      const am = ctx.createGain();
      am.gain.value = 0.5;
      gain.disconnect();
      gain.connect(am).connect(fader);
      this.lfo(r.buzz, 0.5, am.gain, 'square');
      this.nodes.push(am);
    }
    if (r.hum) {
      for (const [hz, level] of [
        [r.hum, 0.08],
        [r.hum * 2, 0.04],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.frequency.value = hz;
        const g = ctx.createGain();
        g.gain.value = bed.level * level;
        osc.connect(g).connect(fader);
        osc.start();
        this.sources.push(osc);
        this.nodes.push(g);
      }
    }
  }

  private lfo(
    rate: number,
    depth: number,
    target: AudioParam,
    type: OscillatorType = 'sine',
  ): void {
    const ctx = this.audio.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = rate;
    const g = ctx.createGain();
    g.gain.value = depth;
    osc.connect(g).connect(target);
    osc.start();
    this.sources.push(osc);
    this.nodes.push(g);
  }

  /** Count down to each call and play it somewhere round the listener. */
  update(dt: number): void {
    if (!this.audio.running) return;
    const calls = this.profile.calls;
    for (let i = 0; i < calls.length; i++) {
      this.timers[i]! -= dt;
      if (this.timers[i]! > 0) continue;
      const c = calls[i]!;
      this.timers[i] = nextCallDelay(c.perMinute, Math.random());
      const pan = this.panners[i]!;
      pan.pan.value = Math.random() * 1.6 - 0.8;
      playCall(this.audio, this.cues, pan, c.kind, c.level * (0.5 + 0.5 * Math.random()));
    }
  }

  dispose(): void {
    this.disposed = true;
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        // Already stopped.
      }
      s.disconnect();
    }
    for (const n of [...this.nodes, ...this.panners]) n.disconnect();
    this.out.disconnect();
  }
}
