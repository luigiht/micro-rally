import { hashSeed, mulberry32 } from '../rng';
import type { CarId } from '../vehicle/CarSpec';

/**
 * How one car's engine sounds. The engine is one periodic wave per car whose
 * fundamental is the four-stroke cycle (two crank turns, `rpm / 120` Hz): its
 * harmonics at multiples of the cylinder count are the firing pulses, and the
 * energy left between them is what makes a boxer rumble, a cross-plane V8
 * burble or a five-cylinder warble.
 */
export interface EngineProfile {
  cylinders: number;
  /** Energy on the orders between firings, 0..1: an uneven firing order or unequal headers. */
  irregularity: number;
  /** Extra weight on half the firing order, 0..1: the V8 and boxer lope. */
  burble: number;
  /** Harmonic fall-off exponent: high is dark and bassy, low is bright and rasping. */
  rolloff: number;
  /** Waveshaper drive, 0..1: how hard and raspy the exhaust sounds. */
  rasp: number;
  /** Turbo whistle pitch at full spool, Hz; 0 for no turbo. */
  whistle: number;
  /** Induction roar under load, 0..1 (carburettors, airboxes). */
  intake: number;
  /** Combustion roughness, 0..1 (a diesel clatters). */
  roughness: number;
}

const FOUR: EngineProfile = {
  cylinders: 4,
  irregularity: 0.15,
  burble: 0,
  rolloff: 0.9,
  rasp: 0.3,
  whistle: 0,
  intake: 0.3,
  roughness: 0.2,
};

const TURBO_FOUR: EngineProfile = {
  ...FOUR,
  rolloff: 0.85,
  rasp: 0.45,
  whistle: 3600,
  intake: 0.4,
};

const CROSS_PLANE_V8: EngineProfile = {
  cylinders: 8,
  irregularity: 0.35,
  burble: 0.75,
  rolloff: 1.15,
  rasp: 0.35,
  whistle: 0,
  intake: 0.4,
  roughness: 0.25,
};

export const ENGINE_PROFILES: Readonly<Record<CarId, EngineProfile>> = {
  hatchback: FOUR,
  coupe: { ...FOUR, irregularity: 0.2, rolloff: 0.8, rasp: 0.4, intake: 0.6 },
  berlinette: { ...FOUR, irregularity: 0.2, rolloff: 0.7, rasp: 0.6, intake: 0.5 },
  t16: { ...TURBO_FOUR, whistle: 3000 },
  // A flat-four on unequal-length headers: the off-beat rumble.
  saloon: { ...TURBO_FOUR, irregularity: 0.3, burble: 0.65, rolloff: 1, whistle: 3400 },
  wrc: { ...TURBO_FOUR, whistle: 3900 },
  // Five cylinders firing every 144°: the warble.
  groupb: { ...TURBO_FOUR, cylinders: 5, irregularity: 0.35, burble: 0.3, whistle: 3200 },
  scrs: { ...TURBO_FOUR, whistle: 4000 },
  s1: { ...TURBO_FOUR, whistle: 3700, rasp: 0.5 },
  focus: { ...TURBO_FOUR, whistle: 3800 },
  // A rally-raid truck's turbo diesel six.
  dakar: {
    cylinders: 6,
    irregularity: 0.25,
    burble: 0.2,
    rolloff: 1.25,
    rasp: 0.2,
    whistle: 1800,
    intake: 0.5,
    roughness: 0.7,
  },
  // A flat-twelve's howl.
  lemans: { ...FOUR, cylinders: 12, irregularity: 0.1, rolloff: 0.6, rasp: 0.45, intake: 0.5 },
  // An air-cooled flat-four.
  buggy: { ...FOUR, irregularity: 0.35, burble: 0.5, rolloff: 0.85, rasp: 0.35, roughness: 0.35 },
  // A high-revving ten: the shriek.
  formula: { ...FOUR, cylinders: 10, irregularity: 0.08, rolloff: 0.5, rasp: 0.5, intake: 0.6 },
  pickup: CROSS_PLANE_V8,
  // A supercharged big-block: deeper, loping, the blower's whine as its "whistle".
  monster: { ...CROSS_PLANE_V8, burble: 0.9, rolloff: 1.3, whistle: 1400, roughness: 0.35 },
};

/** Fundamental of the engine wave: one four-stroke cycle, two crank turns. */
export function cycleHz(rpm: number): number {
  return Math.max(0, rpm) / 120;
}

/** Firing pulses per second: half the cylinders fire each crank turn. */
export function firingHz(profile: EngineProfile, rpm: number): number {
  return cycleHz(rpm) * profile.cylinders;
}

/**
 * The periodic wave's coefficients (`real`, `imag`, index 0 the DC term left
 * at 0) for `count` harmonics of the cycle. Deterministic per car, so the same
 * car always sounds the same.
 */
export function engineHarmonics(
  id: CarId,
  profile: EngineProfile,
  count: number,
): { real: Float32Array; imag: Float32Array } {
  const real = new Float32Array(count + 1);
  const imag = new Float32Array(count + 1);
  const rand = mulberry32(hashSeed('engine', id));
  const c = profile.cylinders;
  const half = c / 2;
  for (let n = 1; n <= count; n++) {
    const base = 1 / Math.pow(n / c, profile.rolloff + 1);
    let amp: number;
    if (n % c === 0) amp = base;
    else if (Number.isInteger(half) && n % half === 0)
      amp = base * Math.max(profile.burble, profile.irregularity);
    else amp = base * profile.irregularity * (0.3 + 0.7 * rand());
    // Below the firing order the cycle's own harmonics are faint unless the engine is lumpy.
    if (n < half) amp *= 0.25 + profile.burble;
    const phase = rand() * Math.PI * 2;
    real[n] = amp * Math.cos(phase);
    imag[n] = amp * Math.sin(phase);
  }
  return { real, imag };
}
