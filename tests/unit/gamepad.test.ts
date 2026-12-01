import { describe, expect, it } from 'vitest';
import { createCarSoundMix } from '@/game/audio/CarSoundMix';
import {
  PAD,
  PadEdges,
  STICK_DEADZONE,
  padControls,
  padInUse,
  shapeSteer,
  shapeTrigger,
  type PadSnapshot,
} from '@/game/input/GamepadMapping';
import { RumbleTracker } from '@/game/input/Rumble';
import { createControlInput } from '@/game/vehicle/ControlInput';

/** A standard pad at rest, with the given buttons (index → value) and axes set. */
function pad(buttons: Record<number, number> = {}, axes: number[] = [0, 0, 0, 0]): PadSnapshot {
  return {
    axes,
    buttons: Array.from({ length: 17 }, (_, i) => {
      const value = buttons[i] ?? 0;
      return { pressed: value > 0.5, value };
    }),
  };
}

describe('gamepad mapping', () => {
  it('ignores a stick near the centre and reaches full lock at full travel', () => {
    expect(shapeSteer(STICK_DEADZONE * 0.9)).toBe(0);
    expect(shapeSteer(-STICK_DEADZONE * 0.9)).toBe(0);
    expect(shapeSteer(1)).toBe(1);
    expect(shapeSteer(-1)).toBe(-1);
    expect(shapeSteer(Number.NaN)).toBe(0);
  });

  it('steers finer near the centre than a linear stick, and symmetrically', () => {
    const half = shapeSteer(0.5);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(0.5);
    expect(shapeSteer(-0.5)).toBeCloseTo(-half, 10);
    expect(shapeSteer(0.8)).toBeGreaterThan(half);
  });

  it('reads triggers as analogue pedals', () => {
    expect(shapeTrigger(0.02)).toBe(0);
    expect(shapeTrigger(1)).toBe(1);
    const out = padControls(pad({ [PAD.rt]: 0.5, [PAD.lt]: 1 }), createControlInput());
    expect(out.throttle).toBeGreaterThan(0.4);
    expect(out.throttle).toBeLessThan(0.55);
    expect(out.brake).toBe(1);
  });

  it('maps the stick, the D-pad and the buttons to the car', () => {
    const out = createControlInput();
    padControls(pad({ [PAD.a]: 1, [PAD.x]: 1 }, [-1, 0, 0, 0]), out);
    expect(out.steer).toBe(-1);
    expect(out.handbrake).toBe(true);
    expect(out.turbo).toBe(true);
    // The D-pad steers at full lock and wins over a resting stick.
    padControls(pad({ [PAD.right]: 1 }), out);
    expect(out.steer).toBe(1);
    expect(out.handbrake).toBe(false);
  });

  it('leaves edge-triggered shifts for the edge tracker', () => {
    const out = createControlInput();
    out.shiftUp = true;
    padControls(pad({ [PAD.rb]: 1 }), out);
    expect(out.shiftUp).toBe(true);
  });

  it('knows a pad at rest from one in use', () => {
    expect(padInUse(pad())).toBe(false);
    expect(padInUse(pad({}, [0.05, 0, 0, 0]))).toBe(false);
    expect(padInUse(pad({ [PAD.rt]: 0.3 }))).toBe(true);
    expect(padInUse(pad({}, [0.5, 0, 0, 0]))).toBe(true);
  });
});

describe('PadEdges', () => {
  it('fires a press once, however long the button is held', () => {
    const e = new PadEdges();
    e.update(pad(), 0.016);
    expect(e.update(pad({ [PAD.y]: 1 }), 0.016).down[PAD.y]).toBe(true);
    expect(e.update(pad({ [PAD.y]: 1 }), 0.016).down[PAD.y]).toBe(false);
    e.update(pad(), 0.016);
    expect(e.update(pad({ [PAD.y]: 1 }), 0.016).down[PAD.y]).toBe(true);
  });

  it('ignores what is already held when the pad is first read', () => {
    const e = new PadEdges();
    const f = e.update(pad({ [PAD.a]: 1, [PAD.down]: 1 }), 0.016);
    expect(f.down[PAD.a]).toBe(false);
    expect(f.nav).toBeNull();
  });

  it('gives a menu direction on the press, then repeats it while held', () => {
    const e = new PadEdges();
    e.update(pad(), 0.016);
    expect(e.update(pad({ [PAD.down]: 1 }), 0.016).nav).toBe('down');
    expect(e.update(pad({ [PAD.down]: 1 }), 0.1).nav).toBeNull();
    // Past the delay it repeats.
    expect(e.update(pad({ [PAD.down]: 1 }), 0.35).nav).toBe('down');
    expect(e.update(pad({ [PAD.down]: 1 }), 0.05).nav).toBeNull();
    expect(e.update(pad({ [PAD.down]: 1 }), 0.1).nav).toBe('down');
  });

  it('reads the left stick as menu directions too', () => {
    const e = new PadEdges();
    e.update(pad(), 0.016);
    expect(e.update(pad({}, [0, -0.9, 0, 0]), 0.016).nav).toBe('up');
    expect(e.update(pad({}, [0.9, 0.2, 0, 0]), 0.016).nav).toBe('right');
    expect(e.update(pad({}, [0.3, 0.3, 0, 0]), 0.016).nav).toBeNull();
  });
});

describe('RumbleTracker', () => {
  const levels = () => ({ strong: 0, weak: 0 });

  it('is still for a car cruising on tarmac', () => {
    const mix = createCarSoundMix();
    mix.surface = 'tarmac';
    mix.roll = 0.6;
    const out = new RumbleTracker().update(mix, 0.016, levels());
    expect(out.strong).toBe(0);
    expect(out.weak).toBe(0);
  });

  it('thumps on a landing and jolts on a hit, then dies away', () => {
    const t = new RumbleTracker();
    const mix = createCarSoundMix();
    mix.landing = 1;
    const landed = t.update(mix, 0.016, levels());
    expect(landed.strong).toBeGreaterThan(0.8);
    mix.landing = 0;
    const out = levels();
    for (let i = 0; i < 60; i++) t.update(mix, 0.016, out);
    expect(out.strong).toBeLessThan(0.02);

    mix.impact = 0.3;
    expect(t.update(mix, 0.016, levels()).strong).toBeGreaterThan(0.5);
  });

  it('a harder landing shakes harder', () => {
    const soft = createCarSoundMix();
    soft.landing = 0.2;
    const hard = createCarSoundMix();
    hard.landing = 0.9;
    expect(new RumbleTracker().update(hard, 0.016, levels()).strong).toBeGreaterThan(
      new RumbleTracker().update(soft, 0.016, levels()).strong,
    );
  });

  it('ticks when the surface changes at speed, not at a standstill or on the first frame', () => {
    const t = new RumbleTracker();
    const mix = createCarSoundMix();
    mix.surface = 'tarmac';
    mix.roll = 0.5;
    expect(t.update(mix, 0.016, levels()).weak).toBe(0);
    mix.surface = 'grass';
    expect(t.update(mix, 0.016, levels()).weak).toBeGreaterThan(0.2);

    const parked = new RumbleTracker();
    const still = createCarSoundMix();
    still.surface = 'tarmac';
    parked.update(still, 0.016, levels());
    still.surface = 'grass';
    expect(parked.update(still, 0.016, levels()).weak).toBe(0);
  });

  it('buzzes lightly on loose ground and more in a slide', () => {
    const t = new RumbleTracker();
    const mix = createCarSoundMix();
    mix.surface = 'gravel';
    mix.scrub = 0.4;
    const rolling = t.update(mix, 0.016, levels()).weak;
    expect(rolling).toBeGreaterThan(0);
    expect(rolling).toBeLessThan(0.1);
    mix.slide = 1;
    mix.scrub = 1;
    expect(t.update(mix, 0.016, levels()).weak).toBeGreaterThan(rolling * 3);
  });

  it('reset drops a fading kick', () => {
    const t = new RumbleTracker();
    const mix = createCarSoundMix();
    mix.impact = 1;
    t.update(mix, 0.016, levels());
    mix.impact = 0;
    t.reset();
    expect(t.update(mix, 0.016, levels()).strong).toBe(0);
  });
});
