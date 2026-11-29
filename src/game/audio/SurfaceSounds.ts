import { hashSeed, mulberry32 } from '../rng';
import type { Surface } from '../vehicle/surfaces';

/**
 * What a surface sounds like under the tyres: a looping texture of coloured
 * noise with grains (stones cracking, snow squeaking, mud squelching) mixed
 * in, played through a band-pass. The texture's playback rate follows the
 * car's speed, so the grains come faster the faster it goes.
 */
export interface SurfaceSound {
  /** White is hiss, pink is crunchy, brown is a low rumble. */
  noise: 'white' | 'pink' | 'brown';
  /** Grains per second at playback rate 1. */
  grains: number;
  /** Each grain's decay, seconds: short clicks for gravel, longer blobs for mud. */
  grainDecay: number;
  /** Grain weight against the noise, 0..1. */
  grainMix: number;
  /** Band-pass centre (Hz) and Q. */
  band: number;
  q: number;
  /** Level of the scrub layer on this surface. */
  level: number;
  /**
   * Each grain's ring, Hz (lowest, highest); omitted rings at a random
   * fraction of the sample rate, a bright click.
   */
  grainHz?: readonly [number, number];
}

export const SURFACE_SOUNDS: Readonly<Record<Surface, SurfaceSound>> = {
  tarmac: { noise: 'brown', grains: 0, grainDecay: 0, grainMix: 0, band: 350, q: 0.6, level: 0.5 },
  track: { noise: 'brown', grains: 0, grainDecay: 0, grainMix: 0, band: 320, q: 0.6, level: 0.45 },
  gravel: {
    noise: 'pink',
    grains: 160,
    grainDecay: 0.004,
    grainMix: 0.7,
    band: 2200,
    q: 0.7,
    level: 1,
  },
  sand: {
    noise: 'white',
    grains: 50,
    grainDecay: 0.002,
    grainMix: 0.3,
    band: 3800,
    q: 0.6,
    level: 0.7,
  },
  dune: {
    noise: 'white',
    grains: 25,
    grainDecay: 0.003,
    grainMix: 0.2,
    band: 2800,
    q: 0.5,
    level: 0.7,
  },
  fechfech: {
    noise: 'pink',
    grains: 30,
    grainDecay: 0.006,
    grainMix: 0.3,
    band: 1400,
    q: 0.5,
    level: 0.8,
  },
  mud: {
    noise: 'brown',
    grains: 28,
    grainDecay: 0.03,
    grainMix: 0.8,
    band: 520,
    q: 0.9,
    level: 0.9,
  },
  snow: {
    noise: 'pink',
    grains: 90,
    grainDecay: 0.009,
    grainMix: 0.75,
    band: 1700,
    q: 1.2,
    level: 0.8,
  },
  grass: { noise: 'white', grains: 0, grainDecay: 0, grainMix: 0, band: 3400, q: 0.5, level: 0.6 },
  water: {
    noise: 'pink',
    grains: 60,
    grainDecay: 0.018,
    grainMix: 0.6,
    band: 900,
    q: 0.8,
    level: 1,
  },
};

/**
 * What a tyre sliding or locked on a loose surface sounds like, on top of
 * its rolling texture: gravel sprays stones, snow squeaks and creaks as it
 * packs, sand pours with a fine hiss, mud squelches low and wet, powder
 * whooshes, grass swishes. Null where something else carries the slide
 * (tarmac and the circuit screech; a ford is all slosh).
 */
export const SLIDE_SOUNDS: Readonly<Record<Surface, SurfaceSound | null>> = {
  tarmac: null,
  track: null,
  water: null,
  gravel: {
    noise: 'pink',
    grains: 420,
    grainDecay: 0.003,
    grainMix: 0.8,
    band: 2600,
    q: 0.6,
    level: 1,
  },
  snow: {
    noise: 'pink',
    grains: 55,
    grainDecay: 0.022,
    grainMix: 0.9,
    band: 1900,
    q: 1.6,
    level: 0.9,
    grainHz: [1100, 2800],
  },
  sand: {
    noise: 'white',
    grains: 900,
    grainDecay: 0.0006,
    grainMix: 0.5,
    band: 5200,
    q: 0.5,
    level: 0.8,
  },
  dune: {
    noise: 'white',
    grains: 500,
    grainDecay: 0.0008,
    grainMix: 0.4,
    band: 3600,
    q: 0.5,
    level: 0.75,
  },
  fechfech: {
    noise: 'pink',
    grains: 0,
    grainDecay: 0,
    grainMix: 0,
    band: 700,
    q: 0.5,
    level: 0.8,
  },
  mud: {
    noise: 'brown',
    grains: 24,
    grainDecay: 0.035,
    grainMix: 0.9,
    band: 480,
    q: 0.7,
    level: 1.4,
    grainHz: [140, 600],
  },
  grass: {
    noise: 'white',
    grains: 70,
    grainDecay: 0.002,
    grainMix: 0.3,
    band: 2600,
    q: 0.7,
    level: 0.5,
  },
};

/**
 * Fills `out` with one loop of `surface`'s rolling texture at `sampleRate`,
 * peak normalised to 1. Deterministic per surface.
 */
export function fillSurfaceTexture(
  surface: Surface,
  out: Float32Array,
  sampleRate: number,
): Float32Array {
  return fillTexture(SURFACE_SOUNDS[surface], hashSeed('surface', surface), out, sampleRate);
}

/**
 * Fills `out` with one loop of `s`, seeded by `seed`, peak normalised to
 * 1: coloured noise with ringing grains mixed in.
 */
export function fillTexture(
  s: SurfaceSound,
  seed: number,
  out: Float32Array,
  sampleRate: number,
): Float32Array {
  const rand = mulberry32(seed);
  fillNoise(s.noise, out, rand);
  if (s.grains > 0) {
    const mix = s.grainMix;
    for (let i = 0; i < out.length; i++) out[i] = out[i]! * (1 - mix);
    const count = Math.round((s.grains * out.length) / sampleRate);
    const decay = Math.max(1, s.grainDecay * sampleRate);
    const span = Math.ceil(decay * 5);
    for (let g = 0; g < count; g++) {
      const at = Math.floor(rand() * out.length);
      const amp = mix * (0.4 + 0.6 * rand()) * (rand() < 0.5 ? -1 : 1);
      // A ringing click: a decaying burst at a random pitch, wrapped round the loop's end.
      const w = s.grainHz
        ? (2 * Math.PI * (s.grainHz[0] + rand() * (s.grainHz[1] - s.grainHz[0]))) / sampleRate
        : (0.15 + rand() * 0.6) * Math.PI;
      for (let k = 0; k < span; k++) {
        const idx = (at + k) % out.length;
        out[idx] = out[idx]! + amp * Math.exp(-k / decay) * Math.sin(w * k);
      }
    }
  }
  return normalise(out);
}

/** White, pink (Paul Kellet's filter) or brown (integrated) noise into `out`. */
export function fillNoise(
  kind: 'white' | 'pink' | 'brown',
  out: Float32Array,
  rand: () => number,
): Float32Array {
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let last = 0;
  for (let i = 0; i < out.length; i++) {
    const w = rand() * 2 - 1;
    if (kind === 'white') out[i] = w;
    else if (kind === 'pink') {
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      out[i] = b0 + b1 + b2 + w * 0.1848;
    } else {
      last = (last + 0.02 * w) / 1.02;
      out[i] = last;
    }
  }
  return normalise(out);
}

function normalise(out: Float32Array): Float32Array {
  let peak = 0;
  for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]!));
  if (peak > 0) for (let i = 0; i < out.length; i++) out[i] = out[i]! / peak;
  return out;
}
