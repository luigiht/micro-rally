import { describe, expect, it } from 'vitest';
import {
  CarSoundTracker,
  createCarSoundInput,
  createCarSoundMix,
  SCREECH_BANDS,
  SCREECH_HZ,
  screechHz,
  type CarSoundInput,
} from '@/game/audio/CarSoundMix';
import { ENGINE_PROFILES, cycleHz, engineHarmonics, firingHz } from '@/game/audio/EngineProfiles';
import { CAR_SPECS, type CarId } from '@/game/vehicle/CarSpec';
import type { Surface } from '@/game/vehicle/surfaces';

const DT = 1 / 60;

function run(tracker: CarSoundTracker, input: CarSoundInput, frames: number) {
  const mix = createCarSoundMix();
  let shifts = 0;
  let blowOffs = 0;
  for (let i = 0; i < frames; i++) {
    tracker.update(input, DT, mix);
    if (mix.shift) shifts++;
    if (mix.blowOff) blowOffs++;
  }
  return { mix, shifts, blowOffs };
}

describe('EngineProfiles', () => {
  it('gives every car an engine', () => {
    for (const id of Object.keys(CAR_SPECS) as CarId[]) expect(ENGINE_PROFILES[id]).toBeDefined();
  });

  it('pitches the wave to the four-stroke cycle and the firing rate to the cylinders', () => {
    expect(cycleHz(6000)).toBe(50);
    expect(firingHz(ENGINE_PROFILES.hatchback, 6000)).toBe(200);
    expect(firingHz(ENGINE_PROFILES.pickup, 6000)).toBe(400);
  });

  it('puts the most energy on the firing order, and is the same every time', () => {
    const p = ENGINE_PROFILES.hatchback;
    const a = engineHarmonics('hatchback', p, 32);
    const b = engineHarmonics('hatchback', p, 32);
    expect(Array.from(a.real)).toEqual(Array.from(b.real));
    const amp = (n: number) => Math.hypot(a.real[n]!, a.imag[n]!);
    expect(a.real[0]).toBe(0);
    for (const n of [1, 2, 3, 5, 6, 7]) expect(amp(4)).toBeGreaterThan(amp(n));
  });

  it('gives a V8 its burble at half the firing order', () => {
    const v8 = engineHarmonics('pickup', ENGINE_PROFILES.pickup, 32);
    const amp = (n: number) => Math.hypot(v8.real[n]!, v8.imag[n]!);
    expect(amp(4)).toBeGreaterThan(amp(3));
    expect(amp(4)).toBeGreaterThan(amp(5));
  });
});

describe('CarSoundTracker', () => {
  const spec = CAR_SPECS.wrc;
  const tracker = () => new CarSoundTracker(ENGINE_PROFILES.wrc, spec.redlineRpm);

  it('carries the revs and their share of the redline', () => {
    const input = { ...createCarSoundInput(), rpm: spec.redlineRpm / 2, throttle: 1 };
    const { mix } = run(tracker(), input, 30);
    expect(mix.rpm).toBe(spec.redlineRpm / 2);
    expect(mix.rev).toBeCloseTo(0.5);
    expect(mix.load).toBeGreaterThan(0.95);
  });

  it('fires one shift event per gear change', () => {
    const t = tracker();
    const input = { ...createCarSoundInput(), rpm: 3000, gear: 1 };
    expect(run(t, input, 10).shifts).toBe(0);
    input.gear = 2;
    expect(run(t, input, 10).shifts).toBe(1);
  });

  it('drops the load while a shift is in progress', () => {
    const input = { ...createCarSoundInput(), rpm: 5000, throttle: 1, shifting: true };
    expect(run(tracker(), input, 30).mix.load).toBeLessThan(0.05);
  });

  it('spools the turbo under load and blows off on a lift', () => {
    const t = tracker();
    const input = { ...createCarSoundInput(), rpm: spec.redlineRpm * 0.85, throttle: 1 };
    const loaded = run(t, input, 180);
    expect(loaded.mix.spool).toBeGreaterThan(0.6);
    input.throttle = 0;
    expect(run(t, input, 5).blowOffs).toBe(1);
  });

  it('makes no pops: lifting, braking and upshifting at high revs fire only a shift and a blow-off', () => {
    const t = tracker();
    const input = { ...createCarSoundInput(), rpm: spec.redlineRpm * 0.85, throttle: 1, gear: 3 };
    run(t, input, 180);
    input.throttle = 0;
    input.gear = 4;
    const lifted = run(t, input, 90);
    expect(lifted.shifts).toBe(1);
    expect(lifted.blowOffs).toBe(1);
    expect('pops' in lifted.mix).toBe(false);
  });

  it('thumps on a hard landing but not on a bump', () => {
    const t = tracker();
    const input = { ...createCarSoundInput(), landings: 0 };
    run(t, input, 2);
    input.landings = 1;
    input.landingImpact = 1;
    expect(run(t, input, 1).mix.landing).toBe(0);
    input.landings = 2;
    input.landingImpact = 6;
    expect(run(t, input, 1).mix.landing).toBeGreaterThan(0.5);
  });

  it('skids on tarmac and crunches on gravel when sliding', () => {
    const input = {
      ...createCarSoundInput(),
      speed: 20,
      slipRear: 0.3,
      surface: 'tarmac' as Surface,
    };
    const tarmac = run(tracker(), input, 5).mix;
    expect(tarmac.skid).toBeGreaterThan(0.5);
    expect(tarmac.scrub).toBe(0);
    input.surface = 'gravel';
    const gravel = run(tracker(), input, 5).mix;
    expect(gravel.skid).toBe(0);
    expect(gravel.scrub).toBeGreaterThan(0.9);
  });

  it('skids under hard braking with the wheels locked, not on a gentle stop', () => {
    const input = {
      ...createCarSoundInput(),
      speed: 20,
      wheelSpin: 1,
      surface: 'tarmac' as Surface,
    };
    expect(run(tracker(), input, 5).mix.skid).toBeGreaterThan(0.8);
    input.wheelSpin = 0.1;
    expect(run(tracker(), input, 5).mix.skid).toBe(0);
  });

  it("slides with the surface's own sound on loose ground, and screeches only on tarmac", () => {
    const input = {
      ...createCarSoundInput(),
      speed: 20,
      wheelSpin: 1,
      surface: 'tarmac' as Surface,
    };
    expect(run(tracker(), input, 5).mix.slide).toBe(0);
    for (const surface of ['mud', 'snow', 'sand', 'gravel'] as const) {
      input.surface = surface;
      const { mix } = run(tracker(), input, 5);
      expect(mix.slide).toBeGreaterThan(0.8);
      expect(mix.skid).toBe(0);
    }
    input.wheelSpin = 0.1;
    expect(run(tracker(), input, 5).mix.slide).toBe(0);
  });

  it('silences the tyres in the air', () => {
    const input = { ...createCarSoundInput(), speed: 20, slipRear: 0.3, grounded: false };
    const { mix } = run(tracker(), input, 5);
    expect(mix.roll + mix.scrub + mix.skid + mix.slide).toBe(0);
    expect(mix.wind).toBeGreaterThan(0);
  });

  it('splashes once on driving into water', () => {
    const t = tracker();
    const input = { ...createCarSoundInput(), speed: 12, surface: 'gravel' as Surface };
    run(t, input, 2);
    input.surface = 'water';
    const mix = createCarSoundMix();
    expect(t.update(input, DT, mix).splash).toBeGreaterThan(0);
    expect(t.update(input, DT, mix).splash).toBe(0);
    expect(mix.wade).toBeGreaterThan(0);
  });

  it('writes into the mix it is given', () => {
    const mix = createCarSoundMix();
    expect(tracker().update(createCarSoundInput(), DT, mix)).toBe(mix);
  });
});

describe('tyre screech pitch', () => {
  it('sits near 1.2 kHz at a crawl and rises with speed and slide, like a recorded screech', () => {
    expect(screechHz(0, 0)).toBe(SCREECH_HZ);
    expect(screechHz(1, 1)).toBeGreaterThan(screechHz(0.3, 1));
    expect(screechHz(1, 1)).toBeLessThanOrEqual(1800);
    expect(screechHz(5, -2)).toBe(screechHz(1, 0));
  });
  it('has a main band and partials above it, each a band of noise rather than a tone', () => {
    expect(SCREECH_BANDS[0]![0]).toBe(1);
    for (const [ratio, q] of SCREECH_BANDS) {
      expect(ratio).toBeGreaterThanOrEqual(1);
      expect(q).toBeLessThan(10);
    }
  });
});
