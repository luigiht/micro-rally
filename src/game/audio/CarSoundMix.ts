import { PAVED, type Surface } from '../vehicle/surfaces';
import type { EngineProfile } from './EngineProfiles';

/** What the car is doing this frame, from the live sim or a replay. */
export interface CarSoundInput {
  rpm: number;
  gear: number;
  /** Signed longitudinal speed, m/s. */
  speed: number;
  /** Throttle pedal, 0..1. */
  throttle: number;
  /** A gear change in progress (the clutch is out, the engine off load). */
  shifting: boolean;
  /** Slip angles, radians. */
  slipFront: number;
  slipRear: number;
  /** 0..1: tyres spinning under power or locked under braking. */
  wheelSpin: number;
  handbrake: boolean;
  grounded: boolean;
  /** The sim's landing counter and the last landing's vertical speed (m/s). */
  landings: number;
  landingImpact: number;
  surface: Surface;
  /** Strongest collision speed (m/s) since the last frame; 0 for none. */
  impact: number;
}

export function createCarSoundInput(): CarSoundInput {
  return {
    rpm: 0,
    gear: 1,
    speed: 0,
    throttle: 0,
    shifting: false,
    slipFront: 0,
    slipRear: 0,
    wheelSpin: 0,
    handbrake: false,
    grounded: true,
    landings: 0,
    landingImpact: 0,
    surface: 'tarmac',
    impact: 0,
  };
}

/** The targets the voices glide to, and this frame's one-shot events (0 / false when none). */
export interface CarSoundMix {
  rpm: number;
  /** rpm as a fraction of the redline, for the exhaust filter. */
  rev: number;
  /** Smoothed engine load, 0..1. */
  load: number;
  /** Turbo spool, 0..1; the whistle's level and pitch. */
  spool: number;
  /** Rolling tyre noise, 0..1. */
  roll: number;
  /** Loose-surface scrub (gravel crunch, snow squeak, mud), 0..1. */
  scrub: number;
  /** A rough skid on tarmac: sliding, spinning or locked under braking, 0..1. */
  skid: number;
  /** The same on a loose surface (gravel spray, snow creak, sand pour, mud squelch), 0..1. */
  slide: number;
  wind: number;
  /** Wading through a watersplash, 0..1. */
  wade: number;
  surface: Surface;
  shift: boolean;
  blowOff: boolean;
  /** Landing thump strength, 0..1. */
  landing: number;
  /** Collision strength, 0..1. */
  impact: number;
  /** Splash entering water, 0..1. */
  splash: number;
  handbrakePull: boolean;
}

export function createCarSoundMix(): CarSoundMix {
  return {
    rpm: 0,
    rev: 0,
    load: 0,
    spool: 0,
    roll: 0,
    scrub: 0,
    skid: 0,
    slide: 0,
    wind: 0,
    wade: 0,
    surface: 'tarmac',
    shift: false,
    blowOff: false,
    landing: 0,
    impact: 0,
    splash: 0,
    handbrakePull: false,
  };
}

const LOAD_TAU = 0.08;
const SPOOL_UP_TAU = 0.6;
const SPOOL_DOWN_TAU = 0.3;
/** Landings slower than this (m/s) are bumps and make no thump. */
const LANDING_MIN = 1.5;
const IMPACT_MIN = 1;
/** Slip angle (rad) that counts as a full slide. */
const FULL_SLIP = 0.25;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const approach = (v: number, target: number, dt: number, tau: number) =>
  v + (target - v) * (1 - Math.exp(-dt / tau));

/**
 * Turns the car's state into sound targets frame by frame, and spots the
 * moments that make a one-shot sound: a gear change, a blow-off, a landing, a hit, a splash, the handbrake. Pure and allocation-free;
 * `update` writes into the mix it's given.
 */
export class CarSoundTracker {
  private load = 0;
  private spool = 0;
  private gear = 0;
  private landings = -1;
  private handbrake = false;
  private surface: Surface | null = null;
  /** The throttle was held open: a lift now blows the turbo off. */
  private wasLoaded = false;

  constructor(
    private profile: EngineProfile,
    private redline: number,
  ) {}

  setCar(profile: EngineProfile, redline: number): void {
    this.profile = profile;
    this.redline = redline;
  }

  /** Forget the edges (a reset, a replay starting) so no event fires for the jump. */
  reset(): void {
    this.landings = -1;
    this.gear = 0;
    this.surface = null;
    this.spool = 0;
  }

  update(i: Readonly<CarSoundInput>, dt: number, out: CarSoundMix): CarSoundMix {
    const p = this.profile;
    const rev = clamp01(i.rpm / this.redline);
    const speed = Math.abs(i.speed);
    const target = i.shifting ? 0 : clamp01(i.throttle);
    this.load = approach(this.load, target, dt, LOAD_TAU);

    // Turbo: spools with load once the revs are up, dumps through the blow-off valve on a lift.
    let blowOff = false;
    if (p.whistle > 0) {
      const boost = target * clamp01((rev - 0.3) / 0.45);
      const tau = boost > this.spool ? SPOOL_UP_TAU : SPOOL_DOWN_TAU;
      if (this.spool > 0.5 && target < 0.2 && this.wasLoaded) {
        blowOff = true;
        this.spool *= 0.3;
      } else this.spool = approach(this.spool, boost, dt, tau);
    } else this.spool = 0;

    this.wasLoaded = target > 0.6 || (this.wasLoaded && target >= 0.15);

    const shift = this.gear !== 0 && i.gear !== this.gear;
    this.gear = i.gear;

    // Tyres: rolling noise with speed, scrub and skid with slip, spin and lock.
    const onGround = i.grounded ? 1 : 0;
    const moving = clamp01(speed / 4);
    const slide = clamp01(Math.max(i.slipRear, i.slipFront * 0.8) / FULL_SLIP) * moving;
    const slip = Math.max(
      slide,
      clamp01(i.wheelSpin) * clamp01(speed / 2 + 0.3),
      i.handbrake ? moving * 0.6 : 0,
    );
    const paved = PAVED.has(i.surface);
    out.roll = clamp01(speed / 30) * onGround;
    out.scrub = (paved ? 0 : Math.max(slip, out.roll * 0.35)) * onGround;
    const sliding = clamp01((slip - 0.2) / 0.6) * onGround;
    out.skid = paved ? sliding : 0;
    out.slide = paved ? 0 : sliding;
    out.wind = clamp01(speed / 50) ** 2;
    out.wade = i.surface === 'water' ? clamp01(speed / 12) * onGround : 0;

    out.splash =
      i.surface === 'water' && this.surface !== null && this.surface !== 'water'
        ? clamp01(speed / 15)
        : 0;
    this.surface = i.surface;

    out.landing = 0;
    if (this.landings >= 0 && i.landings > this.landings && i.landingImpact > LANDING_MIN)
      out.landing = clamp01((i.landingImpact - LANDING_MIN) / 6);
    this.landings = i.landings;

    out.handbrakePull = i.handbrake && !this.handbrake;
    this.handbrake = i.handbrake;

    out.rpm = i.rpm;
    out.rev = rev;
    out.load = this.load;
    out.spool = this.spool;
    out.surface = i.surface;
    out.shift = shift;
    out.blowOff = blowOff;
    out.impact = i.impact > IMPACT_MIN ? clamp01(i.impact / 14) : 0;
    return out;
  }
}

/** The tyre screech's main band at rest, Hz; `screechHz` raises it with speed and slide. */
export const SCREECH_HZ = 1200;

/**
 * The screech's bands: [ratio to the main pitch, Q, level]. A recorded
 * screech shows a strong band near 1.2–1.6 kHz, a second near ×2 and a faint
 * third near ×3.3, each a few hundred Hz wide (noise, not a tone).
 */
export const SCREECH_BANDS: readonly (readonly [number, number, number])[] = [
  [1, 7, 1],
  [2.1, 6, 0.55],
  [3.3, 5, 0.25],
];

/** The screech's main pitch for the car's speed (`roll`) and slide (`skid`), both 0..1. */
export function screechHz(roll: number, skid: number): number {
  return SCREECH_HZ + 350 * clamp01(roll) + 150 * clamp01(skid);
}
