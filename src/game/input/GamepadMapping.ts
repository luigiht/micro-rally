import type { ControlInput } from '@/game/vehicle/ControlInput';

/** What the mapping reads of a controller: the Gamepad API's shape, without the DOM type. */
export interface PadSnapshot {
  readonly axes: readonly number[];
  readonly buttons: readonly { readonly pressed: boolean; readonly value: number }[];
}

/** Button indices of the Gamepad API's "standard" layout (an Xbox pad's names). */
export const PAD = {
  a: 0,
  b: 1,
  x: 2,
  y: 3,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  back: 8,
  start: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;

/** Stick travel ignored round the centre, so a worn stick doesn't steer. */
export const STICK_DEADZONE = 0.12;
/** Trigger travel ignored at rest. */
export const TRIGGER_DEADZONE = 0.04;
/** Steering response: above 1 gives finer control near the centre, full lock still at full stick. */
export const STEER_CURVE = 1.6;
/** Stick deflection that counts as a menu direction. */
const NAV_THRESHOLD = 0.6;
/** A held menu direction repeats after this long, then at this interval (seconds). */
const NAV_REPEAT_DELAY = 0.4;
const NAV_REPEAT_EVERY = 0.12;

/** A stick axis as steering: dead round the centre, rescaled to reach ±1, curved for precision. */
export function shapeSteer(x: number): number {
  const mag = Math.abs(x);
  if (!(mag > STICK_DEADZONE)) return 0;
  const t = Math.min(1, (mag - STICK_DEADZONE) / (1 - STICK_DEADZONE));
  return Math.sign(x) * t ** STEER_CURVE;
}

/** A trigger as a pedal, 0..1 and linear past a small dead travel. */
export function shapeTrigger(v: number): number {
  if (!(v > TRIGGER_DEADZONE)) return 0;
  return Math.min(1, (v - TRIGGER_DEADZONE) / (1 - TRIGGER_DEADZONE));
}

const pressed = (pad: PadSnapshot, i: number): boolean => pad.buttons[i]?.pressed === true;

/**
 * Write the pad's held controls into `out`: right trigger throttle, left
 * trigger brake, left stick (or the D-pad) steering, A handbrake, X turbo.
 * The edge-triggered shifts are left alone; `PadEdges` raises those.
 */
export function padControls(pad: PadSnapshot, out: ControlInput): ControlInput {
  out.throttle = shapeTrigger(pad.buttons[PAD.rt]?.value ?? 0);
  out.brake = shapeTrigger(pad.buttons[PAD.lt]?.value ?? 0);
  const dpad = (pressed(pad, PAD.right) ? 1 : 0) - (pressed(pad, PAD.left) ? 1 : 0);
  out.steer = dpad !== 0 ? dpad : shapeSteer(pad.axes[0] ?? 0);
  out.handbrake = pressed(pad, PAD.a);
  out.turbo = pressed(pad, PAD.x);
  return out;
}

/** True when the driver is using the pad at all: any button down or the left stick off centre. */
export function padInUse(pad: PadSnapshot): boolean {
  for (const b of pad.buttons) if (b.pressed || b.value > TRIGGER_DEADZONE) return true;
  return Math.abs(pad.axes[0] ?? 0) > STICK_DEADZONE || Math.abs(pad.axes[1] ?? 0) > NAV_THRESHOLD;
}

export type NavDirection = 'up' | 'down' | 'left' | 'right';

/** What changed on the pad this frame. */
export interface PadFrame {
  /** Buttons that went down this frame, by `PAD` index. */
  readonly down: boolean[];
  /** A menu direction pressed this frame, or repeating while held (D-pad or left stick). */
  nav: NavDirection | null;
}

function navHeld(pad: PadSnapshot): NavDirection | null {
  if (pressed(pad, PAD.up)) return 'up';
  if (pressed(pad, PAD.down)) return 'down';
  if (pressed(pad, PAD.left)) return 'left';
  if (pressed(pad, PAD.right)) return 'right';
  const x = pad.axes[0] ?? 0;
  const y = pad.axes[1] ?? 0;
  if (Math.abs(y) >= Math.abs(x)) {
    if (y < -NAV_THRESHOLD) return 'up';
    if (y > NAV_THRESHOLD) return 'down';
  } else {
    if (x < -NAV_THRESHOLD) return 'left';
    if (x > NAV_THRESHOLD) return 'right';
  }
  return null;
}

/**
 * Spots button presses (a press fires once, however long it is held) and
 * menu directions, which repeat while held like a keyboard's arrows.
 * Allocation-free: `update` returns the same frame object every time.
 */
export class PadEdges {
  private readonly held: boolean[] = [];
  private readonly frame: PadFrame = { down: [], nav: null };
  private navHeld: NavDirection | null = null;
  private navTimer = 0;

  /** Forget what was held (the pad changed or went away), so nothing fires for it. */
  reset(): void {
    this.held.length = 0;
    this.navHeld = null;
  }

  update(pad: PadSnapshot, dt: number): PadFrame {
    const f = this.frame;
    const first = this.held.length === 0;
    for (let i = 0; i < pad.buttons.length; i++) {
      const now = pad.buttons[i]!.pressed;
      // Buttons already down when the pad is first read (the press that woke it) don't count.
      f.down[i] = now && !first && this.held[i] !== true;
      this.held[i] = now;
    }
    const nav = navHeld(pad);
    f.nav = null;
    if (nav !== this.navHeld) {
      this.navHeld = nav;
      this.navTimer = NAV_REPEAT_DELAY;
      if (!first) f.nav = nav;
    } else if (nav) {
      this.navTimer -= dt;
      if (this.navTimer <= 0) {
        this.navTimer = NAV_REPEAT_EVERY;
        f.nav = nav;
      }
    }
    return f;
  }
}
