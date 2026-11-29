import { fillNoise } from '@/game/audio/SurfaceSounds';
import { mulberry32 } from '@/game/rng';

export type BusId = 'engine' | 'effects' | 'ambience' | 'music';
export const BUS_IDS: readonly BusId[] = ['engine', 'effects', 'ambience', 'music'];

/** Seconds a level change glides over, so sliders and pauses never click. */
const GLIDE = 0.05;

/**
 * The game's one `AudioContext`: a master gain into a gentle compressor, and
 * a bus per kind of sound under it (engine, effects, ambience, music), each
 * with the player's level. A separate `drive` gain under the engine, effects
 * and ambience falls silent while a panel pauses the game. The context
 * starts suspended and resumes on the first key, click or touch (browsers,
 * iOS and the Electron shell all require a gesture), and suspends while the
 * tab is hidden.
 */
export class AudioEngine {
  readonly ctx: AudioContext;
  readonly master: GainNode;
  readonly buses: Readonly<Record<BusId, GainNode>>;
  /** Engine, effects and ambience go through this on top of their bus; music doesn't. */
  readonly drive: Record<'engine' | 'effects' | 'ambience', GainNode>;
  private readonly noise = new Map<string, AudioBuffer>();
  private readonly unlockEvents = ['pointerdown', 'keydown', 'touchend'] as const;
  private disposed = false;

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' });
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.2;
    this.master = this.ctx.createGain();
    this.master.connect(comp).connect(this.ctx.destination);
    const bus = (id: BusId) => {
      const g = this.ctx.createGain();
      g.connect(this.master);
      return [id, g] as const;
    };
    this.buses = Object.fromEntries(BUS_IDS.map(bus)) as Record<BusId, GainNode>;
    const sub = (id: 'engine' | 'effects' | 'ambience') => {
      const g = this.ctx.createGain();
      g.connect(this.buses[id]);
      return g;
    };
    this.drive = { engine: sub('engine'), effects: sub('effects'), ambience: sub('ambience') };
    for (const e of this.unlockEvents) window.addEventListener(e, this.unlock, { capture: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  get running(): boolean {
    return this.ctx.state === 'running';
  }

  /** Glide a gain to `value`. */
  set(param: AudioParam, value: number, glide = GLIDE): void {
    param.setTargetAtTime(value, this.ctx.currentTime, glide);
  }

  /** A shared one-second looping noise buffer of the given colour. */
  noiseBuffer(kind: 'white' | 'pink' | 'brown'): AudioBuffer {
    let b = this.noise.get(kind);
    if (!b) {
      b = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      fillNoise(kind, b.getChannelData(0), mulberry32(kind.length * 977));
      this.noise.set(kind, b);
    }
    return b;
  }

  /** A looping source of `buffer`, started now. */
  loop(buffer: AudioBuffer, rate = 1, offset = 0): AudioBufferSourceNode {
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.loop = true;
    s.playbackRate.value = rate;
    s.start(0, offset % buffer.duration);
    return s;
  }

  private readonly unlock = (): void => {
    if (this.disposed || document.hidden) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
  };

  private readonly onVisibility = (): void => {
    if (document.hidden) void this.ctx.suspend().catch(() => undefined);
    else if (navigator.userActivation?.hasBeenActive !== false) this.unlock();
  };

  dispose(): void {
    this.disposed = true;
    for (const e of this.unlockEvents)
      window.removeEventListener(e, this.unlock, { capture: true });
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.noise.clear();
    void this.ctx.close().catch(() => undefined);
  }
}

let engine: AudioEngine | null = null;

/** The shared engine, created on first use in the browser; null where Web Audio is missing. */
export function getAudio(): AudioEngine | null {
  if (engine) return engine;
  if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return null;
  try {
    engine = new AudioEngine();
  } catch {
    return null;
  }
  return engine;
}

/** Development and e2e aid: the live engine without creating one. */
export function peekAudio(): AudioEngine | null {
  return engine;
}
