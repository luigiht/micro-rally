import type { CatalogCarId } from '../economy/cars';
import { entryFee } from '../economy/prize';
import type { UpgradeLevels } from '../economy/upgrades';
import { CAREER_REGIONS, careerBrief, careerPlace, isCareerIndex } from './CareerRegions';
import { regionFinish } from './Championship';

/** Money, cars and upgrades: Career keeps its own, apart from free play's. */
export interface Wallet {
  money: number;
  carId: CatalogCarId;
  ownedCars: CatalogCarId[];
  upgrades: UpgradeLevels;
}

export interface CareerResult {
  /** The best time, which is the one that counts. */
  best: number;
  splits: number[];
  /** Finished runs of the stage, the first included. */
  attempts: number;
}

/** Everything the Career keeps in the save. */
export interface CareerProgress {
  wallet: Wallet;
  /** Career stage index → the player's best run. */
  results: Record<number, CareerResult>;
  /** Highest region open (0-based). Only ever grows, so re-tuning never locks a region again. */
  unlocked: number;
  /** Regions won (0-based), in the order they were won. Only ever grows. */
  trophies: number[];
  /** The stage last driven or picked, for the hub to open on. */
  lastStage: number;
}

export const NEW_WALLET: Readonly<Wallet> = {
  money: 0,
  carId: 'hatchback',
  ownedCars: ['hatchback'],
  upgrades: {},
};

export function newCareer(): CareerProgress {
  return {
    wallet: { ...NEW_WALLET, ownedCars: ['hatchback'] },
    results: {},
    unlocked: 0,
    trophies: [],
    lastStage: 0,
  };
}

/** Whether Career stage `index` can be driven: its region is open and the stage before it is finished. */
export function stageOpen(
  progress: Pick<CareerProgress, 'results' | 'unlocked'>,
  index: number,
): boolean {
  if (!isCareerIndex(index)) return false;
  const { region, stage } = careerPlace(index);
  if (region > progress.unlocked) return false;
  return stage === 0 || progress.results[index - 1] !== undefined;
}

/** What a retry of Career stage `index` costs; the first run is free (`hasRun` false). */
export function retryFee(index: number, hasRun: boolean): number {
  if (!hasRun) return 0;
  const b = careerBrief(index);
  return entryFee({
    lengthM: b.length,
    surface: b.surface,
    parTime: b.parTime,
    loop: b.loop,
    circuit: b.stageType === 'circuit',
  });
}

/** The fee actually taken: never more than the player has, so a retry is never out of reach. */
export function feeCharged(fee: number, money: number): number {
  return Math.max(0, Math.min(fee, money));
}

export interface FinishOutcome {
  progress: CareerProgress;
  newRecord: boolean;
  previousBest: number | null;
  /** Set when this finish completed a region in the top three for the first time. */
  unlockedRegion: number | null;
  /** Set when this finish won a region for the first time. */
  trophy: number | null;
}

/**
 * A finished run of Career stage `index`: the best time is kept, and a
 * region whose championship now ends in the top three opens the next one
 * (first place adds its trophy). Retrying an earlier stage can lift a
 * finished region's result, so every finish re-reads its region.
 */
export function recordFinish(
  progress: CareerProgress,
  index: number,
  time: number,
  splits: readonly number[],
): FinishOutcome {
  const prev = progress.results[index];
  const newRecord = !prev || time < prev.best;
  const results = {
    ...progress.results,
    [index]: newRecord
      ? { best: time, splits: [...splits], attempts: (prev?.attempts ?? 0) + 1 }
      : { ...prev!, attempts: prev!.attempts + 1 },
  };
  const { region } = careerPlace(index);
  const place = regionFinish(region, results);
  let { unlocked, trophies } = progress;
  let unlockedRegion: number | null = null;
  let trophy: number | null = null;
  if (place !== null && place <= 3 && region + 1 > unlocked && region + 1 < CAREER_REGIONS.length) {
    unlocked = region + 1;
    unlockedRegion = unlocked;
  }
  if (place === 1 && !trophies.includes(region)) {
    trophies = [...trophies, region];
    trophy = region;
  }
  return {
    progress: { ...progress, results, unlocked, trophies, lastStage: index },
    newRecord,
    previousBest: prev?.best ?? null,
    unlockedRegion,
    trophy,
  };
}
