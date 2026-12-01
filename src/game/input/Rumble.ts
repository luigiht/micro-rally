import type { CarSoundMix } from '@/game/audio/CarSoundMix';
import type { Surface } from '@/game/vehicle/surfaces';

/** A controller's two motors, each 0..1: the heavy low one and the light buzzy one. */
export interface RumbleLevels {
  strong: number;
  weak: number;
}

/** A kick dies away with this time constant (seconds). */
const PULSE_TAU = 0.11;
/** Below this rolling level (about 3 m/s) a change of surface isn't felt. */
const SURFACE_MIN_ROLL = 0.1;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Turns what the car is doing into controller vibration, from the same mix
 * the sound uses: a thump on landings, a jolt on hits, a splash into water,
 * a tick as the road's surface changes, and a light texture while the tyres
 * slide or run on a loose surface. Pure and allocation-free.
 */
export class RumbleTracker {
  private strong = 0;
  private weak = 0;
  private surface: Surface | null = null;

  /** Drop any kick still fading and forget the surface (a reset, a pause). */
  reset(): void {
    this.strong = 0;
    this.weak = 0;
    this.surface = null;
  }

  update(mix: Readonly<CarSoundMix>, dt: number, out: RumbleLevels): RumbleLevels {
    const decay = Math.exp(-dt / PULSE_TAU);
    this.strong *= decay;
    this.weak *= decay;

    if (mix.landing > 0) this.kick(0.35 + 0.65 * mix.landing, 0.3 * mix.landing);
    if (mix.impact > 0) this.kick(0.5 + 0.5 * mix.impact, 0.6);
    if (mix.splash > 0) this.kick(0.25 * mix.splash, 0.4 + 0.4 * mix.splash);
    // Tarmac to mud, gravel to a kerb: a short tick. Water has its splash.
    if (
      this.surface !== null &&
      mix.surface !== this.surface &&
      mix.surface !== 'water' &&
      this.surface !== 'water' &&
      mix.roll > SURFACE_MIN_ROLL
    )
      this.kick(0.15, 0.35);
    this.surface = mix.surface;

    // The road underneath: loose surfaces buzz faintly, a slide or a lock-up more, wading drags.
    const sliding = Math.max(mix.skid, mix.slide);
    out.strong = clamp01(Math.max(this.strong, sliding * 0.15 + mix.wade * 0.2));
    out.weak = clamp01(Math.max(this.weak, mix.scrub * 0.12 + sliding * 0.35 + mix.wade * 0.3));
    return out;
  }

  private kick(strong: number, weak: number): void {
    this.strong = Math.max(this.strong, strong);
    this.weak = Math.max(this.weak, weak);
  }
}
