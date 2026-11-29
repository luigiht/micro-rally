import { CUES, SFX_IDS, sfxUrl, type Beep, type Cue, type SfxId } from '@/game/audio/SoundCues';
import type { AudioEngine } from './AudioEngine';
import { loadAudioFile } from './RecordingLoader';

export interface PlayOptions {
  volume?: number;
  rate?: number;
  pan?: number;
  dest?: AudioNode;
  /** Context time to start at; now when omitted. */
  when?: number;
}

/**
 * The one-shot sounds: CC0 recordings (`public/audio/sfx/`, fetched once
 * when audio starts, about 150 KB) and clean synthesised beeps, played by
 * cue (`SoundCues`). Voices that layer a recording into their own sound
 * (crashes, landings, splashes, thunder) take its buffer with
 * `buffer` and fall back to their synthesis while it is null.
 */
export class CueSounds {
  private readonly buffers = new Map<SfxId, AudioBuffer>();

  constructor(private readonly audio: AudioEngine) {}

  /** Fetch every recording; safe to call repeatedly. */
  load(): Promise<void> {
    return Promise.all(
      SFX_IDS.map(async (id) => {
        const b = await loadAudioFile(this.audio, sfxUrl(id));
        if (b) this.buffers.set(id, b);
      }),
    ).then(() => undefined);
  }

  buffer(id: SfxId): AudioBuffer | null {
    return this.buffers.get(id) ?? null;
  }

  /**
   * Play `cue` into `dest` (by default straight to the master, under the
   * general volume only, so it plays while paused and with driving sound
   * off); `rate` shifts a recording's pitch, `pan` places it left to right.
   */
  play(cue: Cue, opts: PlayOptions = {}): void {
    if (!this.audio.running) return;
    const c = CUES[cue];
    const when = opts.when ?? this.audio.ctx.currentTime;
    if ('beep' in c) {
      this.beep(c.beep, opts, when);
      return;
    }
    const repeats = c.repeats ?? 1;
    for (let i = 0; i < repeats; i++)
      this.sample(c.sample, {
        ...opts,
        volume: c.level * (opts.volume ?? 1),
        rate: (c.rate ?? 1) * (opts.rate ?? 1),
        when: when + i * (c.gap ?? 0),
      });
  }

  /** Play a recording directly; false when it hasn't loaded. */
  sample(id: SfxId, opts: PlayOptions = {}): boolean {
    const buffer = this.buffers.get(id);
    if (!buffer || !this.audio.running) return false;
    const ctx = this.audio.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = opts.rate ?? 1;
    const gain = ctx.createGain();
    gain.gain.value = opts.volume ?? 1;
    src.connect(gain).connect(this.panned(opts.pan, opts.dest));
    src.start(opts.when ?? 0);
    return true;
  }

  /** Where to connect a sound: `dest` (or the master), through a stereo panner when `pan` is set. */
  private panned(pan: number | undefined, dest?: AudioNode): AudioNode {
    const out = dest ?? this.audio.master;
    if (!pan) return out;
    const p = this.audio.ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(out);
    return p;
  }

  private beep(b: Beep, opts: PlayOptions, when: number): void {
    const ctx = this.audio.ctx;
    const dest = this.panned(opts.pan, opts.dest);
    const level = b.level * (opts.volume ?? 1);
    for (let i = 0; i < (b.repeats ?? 1); i++) {
      const t = when + i * (b.gap ?? 0);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + 0.005);
      env.gain.setValueAtTime(level, t + b.seconds - 0.02);
      env.gain.linearRampToValueAtTime(0, t + b.seconds);
      env.connect(dest);
      const o = ctx.createOscillator();
      o.frequency.value = b.hz;
      o.connect(env);
      o.start(t);
      o.stop(t + b.seconds + 0.02);
    }
  }
}
