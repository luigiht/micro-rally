import { SCREECH_BANDS, SCREECH_HZ, screechHz, type CarSoundMix } from '@/game/audio/CarSoundMix';
import { hashSeed } from '@/game/rng';
import {
  fillTexture,
  SLIDE_SOUNDS,
  SURFACE_SOUNDS,
  type SurfaceSound,
} from '@/game/audio/SurfaceSounds';
import type { Surface } from '@/game/vehicle/surfaces';
import type { AudioEngine } from '../AudioEngine';

/** Seconds of each surface's looping texture. */
const TEXTURE_SECONDS = 1.5;
/** Crossfade between surfaces, seconds (time constant). */
const FADE = 0.08;

interface ScrubLayer {
  src: AudioBufferSourceNode;
  band: BiquadFilterNode;
  gain: GainNode;
  surface: Surface;
}

function roughCurve(drive: number): Float32Array<ArrayBuffer> {
  const n = 512;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(drive * x) / Math.tanh(drive);
  }
  return c;
}

/**
 * The tyres: a low rolling rumble with speed, the surface's own texture
 * (gravel crunch, snow squeak, mud, sand hiss, a ford's slosh) with slip and
 * speed, and, when they slide or lock under braking, a slide texture of the
 * surface's own (gravel spray, snow creak, sand pour, mud squelch), all
 * crossfading when the surface under the car changes. On tarmac the slide
 * is a screech. The screech follows a real
 * recording's shape: narrow, grainy noise bands at about 1.2–1.7 kHz and two
 * partials above, falling with speed and wavering, a hiss on top, a chatter
 * that quickens with the slide, over a low judder.
 */
export class TyreVoice {
  readonly out: GainNode;
  private readonly textures = new Map<string, AudioBuffer>();
  private scrub: ScrubLayer | null = null;
  /** The slide on a loose surface; null where the surface has none (tarmac screeches instead). */
  private slide: ScrubLayer | null = null;
  private slideSurface: Surface | null = null;
  private readonly rollGain: GainNode;
  private readonly rollFilter: BiquadFilterNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly nodes: AudioNode[] = [];
  private readonly skidGain: GainNode;
  private readonly chatter: OscillatorNode;
  private readonly judderGain: GainNode;
  private readonly bands: { filter: BiquadFilterNode; ratio: number }[] = [];

  constructor(private readonly audio: AudioEngine) {
    const ctx = audio.ctx;
    this.out = ctx.createGain();
    const roll = audio.loop(audio.noiseBuffer('brown'), 1, Math.random());
    this.rollFilter = ctx.createBiquadFilter();
    this.rollFilter.type = 'lowpass';
    this.rollFilter.frequency.value = 260;
    this.rollGain = ctx.createGain();
    this.rollGain.gain.value = 0;
    roll.connect(this.rollFilter).connect(this.rollGain).connect(this.out);
    this.sources.push(roll);
    this.nodes.push(this.rollFilter, this.rollGain);

    // The screech: white noise through narrow bands at the rubber's pitch and two partials
    // above it, so it reads as a grainy wavering band (a real screech), never a clean tone.
    const noise = audio.loop(audio.noiseBuffer('white'), 1, Math.random());
    const shaper = ctx.createWaveShaper();
    shaper.curve = roughCurve(1.6);
    for (const [ratio, q, level] of SCREECH_BANDS) {
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = SCREECH_HZ * ratio;
      band.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = level;
      noise.connect(band).connect(g).connect(shaper);
      this.bands.push({ filter: band, ratio });
      this.nodes.push(band, g);
    }
    // Hiss: the broadband top of the slide.
    const hiss = ctx.createBiquadFilter();
    hiss.type = 'highpass';
    hiss.frequency.value = 4800;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.025;
    noise.connect(hiss).connect(hissGain).connect(shaper);
    // Chatter: the rubber grabbing and letting go, a ragged grain on the amplitude.
    const chop = ctx.createGain();
    chop.gain.value = 0.8;
    this.chatter = ctx.createOscillator();
    this.chatter.type = 'sawtooth';
    this.chatter.frequency.value = 40;
    const depth = ctx.createGain();
    depth.gain.value = 0.2;
    this.chatter.connect(depth).connect(chop.gain);
    this.chatter.start();
    this.skidGain = ctx.createGain();
    this.skidGain.gain.value = 0;
    shaper.connect(chop).connect(this.skidGain).connect(this.out);
    this.nodes.push(hiss, hissGain);
    // Judder: the car shaking over a locked or sliding tyre, felt more than heard.
    const judder = audio.loop(audio.noiseBuffer('brown'), 1.4, Math.random());
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 160;
    this.judderGain = ctx.createGain();
    this.judderGain.gain.value = 0;
    judder.connect(low).connect(this.judderGain).connect(this.out);
    this.sources.push(noise, this.chatter, judder);
    this.nodes.push(shaper, chop, depth, this.skidGain, low, this.judderGain);
  }

  private texture(kind: 'roll' | 'slide', surface: Surface, sound: SurfaceSound): AudioBuffer {
    const key = `${kind}:${surface}`;
    let b = this.textures.get(key);
    if (!b) {
      const ctx = this.audio.ctx;
      b = ctx.createBuffer(1, Math.round(ctx.sampleRate * TEXTURE_SECONDS), ctx.sampleRate);
      const seed = kind === 'roll' ? hashSeed('surface', surface) : hashSeed('slide', surface);
      fillTexture(sound, seed, b.getChannelData(0), ctx.sampleRate);
      this.textures.set(key, b);
    }
    return b;
  }

  /** A looping texture through its band-pass, silent until `update` raises it. */
  private layer(kind: 'roll' | 'slide', surface: Surface, sound: SurfaceSound): ScrubLayer {
    const ctx = this.audio.ctx;
    const tex = this.texture(kind, surface, sound);
    const src = this.audio.loop(tex, 1, Math.random() * TEXTURE_SECONDS);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = sound.band;
    band.Q.value = sound.q;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(band).connect(gain).connect(this.out);
    return { src, band, gain, surface };
  }

  /** Fade a layer out, then stop it and let it go. */
  private retire(old: ScrubLayer | null): void {
    if (!old) return;
    const t = this.audio.ctx.currentTime;
    old.gain.gain.setTargetAtTime(0, t, FADE);
    old.src.stop(t + FADE * 6);
    old.src.onended = () => {
      old.src.disconnect();
      old.band.disconnect();
      old.gain.disconnect();
    };
  }

  /** Swap to `surface`'s textures: the old layers fade out and stop, the new ones fade in. */
  private switchTo(surface: Surface): void {
    this.retire(this.scrub);
    this.scrub = this.layer('roll', surface, SURFACE_SOUNDS[surface]);
    this.retire(this.slide);
    const slide = SLIDE_SOUNDS[surface];
    this.slide = slide ? this.layer('slide', surface, slide) : null;
    this.slideSurface = surface;
  }

  update(mix: Readonly<CarSoundMix>): void {
    const t = this.audio.ctx.currentTime;
    if (this.slideSurface !== mix.surface) this.switchTo(mix.surface);
    const layer = this.scrub!;
    const s = SURFACE_SOUNDS[mix.surface];
    const scrub = Math.max(mix.scrub, mix.wade);
    layer.gain.gain.setTargetAtTime(0.5 * s.level * scrub, t, FADE);
    layer.src.playbackRate.setTargetAtTime(0.45 + 1.6 * mix.roll, t, 0.1);
    // The slide: its own texture per surface, louder with the slide, a touch faster with speed.
    if (this.slide) {
      const slide = SLIDE_SOUNDS[mix.surface]!;
      this.slide.gain.gain.setTargetAtTime(0.7 * slide.level * mix.slide, t, 0.05);
      this.slide.src.playbackRate.setTargetAtTime(0.8 + 0.5 * mix.roll, t, 0.1);
    }
    this.rollGain.gain.setTargetAtTime(0.35 * mix.roll, t, 0.1);
    this.rollFilter.frequency.setTargetAtTime(160 + 300 * mix.roll, t, 0.1);
    // A harder slide chatters faster and with a little randomness, so it never settles into a note.
    this.chatter.frequency.setTargetAtTime(35 + 30 * mix.skid + 10 * Math.random(), t, 0.05);
    // The screech's pitch falls with the car's speed, and wavers a little, like the real thing.
    const hz = screechHz(mix.roll, mix.skid) * (1 + 0.03 * (Math.random() * 2 - 1));
    for (const b of this.bands) b.filter.frequency.setTargetAtTime(hz * b.ratio, t, 0.04);
    this.skidGain.gain.setTargetAtTime(0.6 * mix.skid, t, 0.04);
    this.judderGain.gain.setTargetAtTime(0.4 * mix.skid, t, 0.05);
  }

  dispose(): void {
    for (const src of [...this.sources, this.scrub?.src, this.slide?.src]) {
      if (!src) continue;
      try {
        src.stop();
      } catch {
        // Already stopped.
      }
      src.disconnect();
    }
    for (const l of [this.scrub, this.slide]) {
      l?.band.disconnect();
      l?.gain.disconnect();
    }
    for (const n of this.nodes) n.disconnect();
    this.out.disconnect();
    this.textures.clear();
  }
}
