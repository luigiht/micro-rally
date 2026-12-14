import { STAGE_TYPES, type StageTypeId } from '../stage/regions';
import { rallyNameAt, stageBrief, type StageBrief, type StageSlot } from '../stage/StageGenerator';

/**
 * The one seed every Career is built from, so every player drives the same
 * hundred stages and rival times stay comparable. Changing it re-lays the
 * whole Career: never do it without a save migration.
 */
export const CAREER_SEED = 0x6a7e2c31;

/**
 * Career regions in unlock order, one rally stage type each: the forgiving
 * woods first, the desert last. Edit here to reorder; every other table that
 * is per region (pace, specialists) is keyed by stage type, not by position.
 */
export const CAREER_REGIONS: readonly StageTypeId[] = [
  'pinewood',
  'autumnal',
  'lakeland',
  'moorland',
  'forest',
  'coastal',
  'savanna',
  'alpine',
  'arctic',
  'desert',
];

export const STAGES_PER_REGION = 10;
export const CAREER_STAGES = CAREER_REGIONS.length * STAGES_PER_REGION;
/** Stages 3, 6 and 9 of a region (0-based 2, 5, 8) carry a village where the type builds them. */
const TOWN_STAGES: readonly number[] = [2, 5, 8];
/** Stage 6 (0-based 5) is the region's long road. */
const LONG_STAGE = 5;
const LONG_STAGE_SCALE = 1.4;
/** Stage lengths ramp from this share of the type's drawn length on stage 1 to `RAMP_TO` on stage 9. */
const RAMP_FROM = 0.85;
const RAMP_TO = 1.15;
/** The difficulty loop (length, bends, relief) steps up every this many regions, up to `MAX_LOOP`. */
const REGIONS_PER_LOOP = 2;
const MAX_LOOP = 4;

export interface CareerPlace {
  /** 0-based region, in `CAREER_REGIONS` order. */
  region: number;
  /** 0-based stage within the region; 9 is the finale. */
  stage: number;
}

export function careerPlace(index: number): CareerPlace {
  return {
    region: Math.floor(index / STAGES_PER_REGION),
    stage: index % STAGES_PER_REGION,
  };
}

export function careerIndex(region: number, stage: number): number {
  return region * STAGES_PER_REGION + stage;
}

export function isCareerIndex(index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < CAREER_STAGES;
}

/** The last stage of every region: the region's own road, with bonus points. */
export function isFinale(index: number): boolean {
  return careerPlace(index).stage === STAGES_PER_REGION - 1;
}

export function regionType(region: number): StageTypeId {
  return CAREER_REGIONS[region]!;
}

/**
 * What Career stage `index` is: always the region's type, never a circuit
 * (circuits are free play's and multiplayer's). A village on 3, 6 and 9
 * where the type builds one, the long road on 6, lengths ramping up to
 * stage 9 and the finale (10) as long as stage 9; the difficulty loop steps
 * up with the region.
 */
function drawnSlot(index: number): StageSlot {
  const { region, stage } = careerPlace(index);
  const loop = Math.min(MAX_LOOP, Math.floor(region / REGIONS_PER_LOOP));
  const stageType = regionType(region);
  const def = STAGE_TYPES[stageType];
  const rampStep = Math.min(stage, STAGES_PER_REGION - 2);
  const ramp = RAMP_FROM + ((RAMP_TO - RAMP_FROM) * rampStep) / (STAGES_PER_REGION - 2);
  const dusk = def.dusk !== undefined && stage % def.dusk.every === def.dusk.every - 1;
  return {
    stageType,
    loop,
    town: def.towns && TOWN_STAGES.includes(stage),
    dusk,
    lengthScale: stage === LONG_STAGE ? ramp * LONG_STAGE_SCALE : ramp,
  };
}

/**
 * What Career stage `index` is (see `drawnSlot`), with a fresh place name
 * when its drawn one is already taken earlier in the region, so no region
 * has two stages of the same name.
 */
export function careerSlot(index: number): StageSlot {
  let slot = slots.get(index);
  if (slot) return slot;
  slot = drawnSlot(index);
  const { region, stage } = careerPlace(index);
  const taken = new Set<string>();
  for (let s = 0; s < stage; s++) taken.add(careerBrief(careerIndex(region, s)).name);
  for (let k = 0; taken.has(stageBrief(CAREER_SEED, index, slot).name); k++) {
    slot = { ...slot, name: rallyNameAt(index * 37 + k) };
  }
  slots.set(index, slot);
  return slot;
}

const slots = new Map<number, StageSlot>();
const briefs = new Map<number, StageBrief>();

/** Name, type, length and par of Career stage `index`, cached. */
export function careerBrief(index: number): StageBrief {
  let brief = briefs.get(index);
  if (!brief) {
    brief = stageBrief(CAREER_SEED, index, careerSlot(index));
    briefs.set(index, brief);
  }
  return brief;
}
