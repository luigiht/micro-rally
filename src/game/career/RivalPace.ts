import { hashSeed, mulberry32 } from '../rng';
import type { StageTypeId } from '../stage/regions';
import type { StageBrief } from '../stage/StageGenerator';
import { CAREER_SEED, careerBrief, careerPlace, regionType } from './CareerRegions';
import type { Rival, RivalTag } from './rivals';
import { skillOn } from './rivals';

/**
 * Every knob of the rivals' pace model, in one place. Rival times are never
 * driven: each is a reference time from the stage's brief, scaled by the
 * rival's skill, spread by their consistency, plus the odd mishap.
 *
 * Calibrated (decision log, "Career rival pace") so the starter hatchback,
 * unupgraded and driven well, places mid-field in every region before
 * `regionPace`; the regions after the first close in by that, so winning
 * there takes upgrades, a better car or a better line.
 */
export const PACE_TUNING = {
  /**
   * The starter hatchback's time "driven well" as a share of par, per stage
   * type: the median over the Career's ten stages of that type of the
   * headless autopilot's run (no upgrades, no hits). It carries what par
   * does not: the corners, climbs and surface of the type's real roads at
   * the Career's difficulty loop.
   */
  typePace: {
    pinewood: 0.905,
    autumnal: 0.877,
    lakeland: 0.922,
    moorland: 0.905,
    forest: 0.976,
    coastal: 0.841,
    savanna: 0.872,
    alpine: 0.899,
    arctic: 0.929,
    desert: 1,
    circuit: 1.03,
    urban: 1,
  } as Readonly<Record<StageTypeId, number>>,
  /** A skill-50 rival's clean time against that "driven well" starter time. */
  refFactor: 1.115,
  /** Per region (unlock order): the field's pace on top of that, tightening region by region. */
  regionPace: [
    1, 0.991, 0.982, 0.973, 0.964, 0.956, 0.947, 0.938, 0.929, 0.92,
  ] as readonly number[],
  /** Each skill point above 50 takes this share off the time (below 50 adds it). */
  skillPerPoint: 0.005,
  /** Spread of a clean run: sigma = base + (100 − consistency) × perPoint, as a share of time. */
  sigmaBase: 0.006,
  sigmaPerPoint: 0.00032,
  /** A run never strays further than this many sigma (so no freak results). */
  sigmaClamp: 2.5,
  /** Chance of a puncture or spin on a stage, before the tag's multiplier. */
  mishapChance: 0.06,
  mishapByTag: { veteran: 0.35, steady: 0.7, aggressive: 1.6, rookie: 1.5 } as Readonly<
    Record<RivalTag, number>
  >,
  /** A mishap costs between these many seconds. */
  mishapMin: 5,
  mishapMax: 20,
} as const;

export type Mishap = 'puncture' | 'spin';

export interface RivalRun {
  rivalId: string;
  /** Stage time, seconds. */
  time: number;
  mishap: Mishap | null;
}

/** The starter car's "driven well" time on Career stage `index` (`typePace`). */
export function starterTime(index: number, brief: StageBrief = careerBrief(index)): number {
  return brief.parTime * PACE_TUNING.typePace[brief.stageType];
}

/** A clean, skill-50 rival's time on Career stage `index`: the starter's, `refFactor`, the region's pace. */
export function referenceTime(index: number, brief: StageBrief = careerBrief(index)): number {
  const { region } = careerPlace(index);
  const t = PACE_TUNING;
  return starterTime(index, brief) * t.refFactor * (t.regionPace[region] ?? 1);
}

/** A standard normal draw (Box–Muller) from two uniforms. */
function gaussian(rand: () => number): number {
  const u = Math.max(1e-9, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * The rival's run on Career stage `index`: the same every time it is asked
 * for (seeded by the Career, the stage and the rival), so a retry never
 * re-rolls the field.
 */
export function rivalRun(
  rival: Rival,
  index: number,
  brief: StageBrief = careerBrief(index),
): RivalRun {
  const t = PACE_TUNING;
  const rand = mulberry32(hashSeed(CAREER_SEED, 'rival', index, rival.id));
  const skill = skillOn(rival, regionType(careerPlace(index).region));
  const clean = referenceTime(index, brief) * (1 - (skill - 50) * t.skillPerPoint);
  const sigma = t.sigmaBase + (100 - rival.consistency) * t.sigmaPerPoint;
  const z = Math.max(-t.sigmaClamp, Math.min(t.sigmaClamp, gaussian(rand)));
  let time = clean * (1 + z * sigma);
  const chance = t.mishapChance * t.mishapByTag[rival.tag];
  let mishap: Mishap | null = null;
  if (rand() < chance) {
    mishap = rand() < 0.5 ? 'puncture' : 'spin';
    time += t.mishapMin + rand() * (t.mishapMax - t.mishapMin);
  }
  // Timed to the hundredth, like the player's clock reads.
  return { rivalId: rival.id, time: Math.round(time * 100) / 100, mishap };
}
