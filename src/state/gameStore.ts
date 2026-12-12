import { create } from 'zustand';
import { carPrice, type CatalogCarId } from '@/game/economy/cars';
import {
  nextUpgradePrice,
  withUpgrade,
  type UpgradeId,
  type UpgradeLevels,
} from '@/game/economy/upgrades';
import type { AudioSettings } from '@/game/audio/AudioSettings';
import { recordFinish, type CareerProgress, type Wallet } from '@/game/career/CareerProgress';
import { SAVE_VERSION, type SaveFile, type StageRecord } from '@/game/save/SaveFile';
import type { StageTypeId } from '@/game/stage/regions';
import { frontierStage } from '@/game/stage/StageHistory';

export type { StageRecord };

export interface StageResult {
  stageIndex: number;
  time: number;
  splits: number[];
  prize: number;
  /** Seconds added to `time` for hits, and how many hits. */
  penalties: number;
  hits: number;
  /** Seconds in the air over the stage's jumps, and the cash they paid on top of the prize. */
  airTime: number;
  airBonus: number;
  repairCost: number;
  parTime: number;
  newRecord: boolean;
  previousBest: number | null;
  /** Career only: the region this finish opened, and the region it won, the first time each happens. */
  unlockedRegion?: number | null;
  trophy?: number | null;
}

/** Which game the active fields belong to: free play's calendar, or the Career. */
export type GameMode = 'free' | 'career';

/** Free play's place and wallet, put aside while the Career has the active fields. */
export interface FreeStash extends Wallet {
  gameSeed: number;
  stageIndex: number;
}

interface GameState {
  /** Null until the player starts or resumes a game from the splash screen. */
  gameId: string | null;
  driverName: string;
  gameSeed: number;
  money: number;
  stageIndex: number;
  /** Bumped to restart the current stage. */
  attempt: number;
  records: Record<number, StageRecord>;
  carId: CatalogCarId;
  ownedCars: CatalogCarId[];
  upgrades: UpgradeLevels;
  /** A multiplayer session's stage types, which its stages cycle through; null for the career calendar. */
  stageTypes: StageTypeId[] | null;
  /**
   * 'career' while the Career is open: `gameSeed`, `stageIndex` and the
   * wallet fields above are then the Career's, free play's wait in
   * `freeStash`, and finishes go to `career` instead of `records`.
   */
  mode: GameMode;
  /** The Career's progress, null until first opened; its `wallet` is stale while `mode` is 'career'. */
  career: CareerProgress | null;
  freeStash: FreeStash | null;
  /** In the Career, the hub or a stage. */
  careerView: 'hub' | 'drive';
  startGame: (gameId: string, driverName: string) => void;
  loadGame: (save: SaveFile, driverName?: string) => void;
  leaveGame: () => void;
  completeStage: (r: Omit<StageResult, 'newRecord' | 'previousBest'>) => StageResult;
  retry: () => void;
  nextStage: () => void;
  /** Drive a completed stage again (or the current one); false if it isn't unlocked yet. */
  driveStage: (index: number) => boolean;
  /** Garage: each returns false when the player can't afford it (or it's maxed / owned). */
  buyUpgrade: (id: UpgradeId) => boolean;
  buyCar: (id: CatalogCarId) => boolean;
  selectCar: (id: CatalogCarId) => void;
}

function randomSeed(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0]!;
}

const NO_GAME = {
  gameId: null,
  driverName: '',
  money: 0,
  stageIndex: 0,
  attempt: 0,
  records: {} as Record<number, StageRecord>,
  carId: 'hatchback' as CatalogCarId,
  ownedCars: ['hatchback'] as CatalogCarId[],
  upgrades: {} as UpgradeLevels,
  stageTypes: null as StageTypeId[] | null,
  mode: 'free' as GameMode,
  career: null as CareerProgress | null,
  freeStash: null as FreeStash | null,
  careerView: 'hub' as 'hub' | 'drive',
};

/** Meta-game state; persisted through `snapshotSave` / `loadGame`. */
export const useGameStore = create<GameState>()((set, get) => ({
  ...NO_GAME,
  gameSeed: randomSeed(),
  startGame: (gameId, driverName) =>
    set({ ...NO_GAME, gameId, driverName, gameSeed: randomSeed() }),
  loadGame: (save, driverName) =>
    set({
      gameId: save.gameId,
      driverName: driverName ?? save.driverName,
      gameSeed: save.gameSeed,
      money: save.money,
      stageIndex: save.stageIndex,
      records: save.records,
      carId: save.carId,
      ownedCars: save.ownedCars,
      upgrades: save.upgrades,
      stageTypes: null,
      attempt: 0,
      mode: 'free',
      career: save.career ?? null,
      freeStash: null,
      careerView: 'hub',
    }),
  leaveGame: () => set({ ...NO_GAME }),
  completeStage: (r) => {
    const s0 = get();
    if (s0.mode === 'career' && s0.career) {
      const out = recordFinish(s0.career, r.stageIndex, r.time, r.splits);
      set((s) => ({
        money: Math.max(0, s.money + r.prize + r.airBonus - r.repairCost),
        career: out.progress,
      }));
      return {
        ...r,
        newRecord: out.newRecord,
        previousBest: out.previousBest,
        unlockedRegion: out.unlockedRegion,
        trophy: out.trophy,
      };
    }
    const prev = s0.records[r.stageIndex];
    const newRecord = !prev || r.time < prev.best;
    set((s) => ({
      money: Math.max(0, s.money + r.prize + r.airBonus - r.repairCost),
      records: newRecord
        ? { ...s.records, [r.stageIndex]: { best: r.time, splits: r.splits } }
        : s.records,
    }));
    return { ...r, newRecord, previousBest: prev?.best ?? null };
  },
  retry: () => set((s) => ({ attempt: s.attempt + 1 })),
  nextStage: () => set((s) => ({ stageIndex: s.stageIndex + 1, attempt: s.attempt + 1 })),
  driveStage: (index) => {
    const s = get();
    if (!Number.isInteger(index) || index < 0) return false;
    if (index > frontierStage(s.stageIndex, s.records)) return false;
    set({ stageIndex: index, attempt: s.attempt + 1 });
    return true;
  },
  buyUpgrade: (id) => {
    const s = get();
    const price = nextUpgradePrice(s.upgrades, id);
    if (price === null || price > s.money) return false;
    set({ money: s.money - price, upgrades: withUpgrade(s.upgrades, id) });
    return true;
  },
  buyCar: (id) => {
    const s = get();
    const price = carPrice(id);
    if (s.ownedCars.includes(id) || price > s.money) return false;
    set({ money: s.money - price, ownedCars: [...s.ownedCars, id], carId: id });
    return true;
  },
  selectCar: (id) => {
    if (get().ownedCars.includes(id)) set({ carId: id });
  },
}));

type SnapshotSource = Pick<
  GameState,
  | 'gameId'
  | 'driverName'
  | 'gameSeed'
  | 'money'
  | 'stageIndex'
  | 'records'
  | 'carId'
  | 'ownedCars'
  | 'upgrades'
> &
  Partial<Pick<GameState, 'mode' | 'career' | 'freeStash'>>;

/** The active wallet fields. */
export function activeWallet(
  s: Pick<GameState, 'money' | 'carId' | 'ownedCars' | 'upgrades'>,
): Wallet {
  return { money: s.money, carId: s.carId, ownedCars: s.ownedCars, upgrades: s.upgrades };
}

/**
 * The persistable part of the state, or null when no game is active. In the
 * Career, free play's place and wallet come from the stash and the active
 * wallet is the Career's.
 */
export function snapshotSave(
  s: SnapshotSource,
  now = Date.now(),
  /** The sound settings to keep with the game (Settings › Sound). */
  audio?: AudioSettings,
): SaveFile | null {
  if (!s.gameId) return null;
  const inCareer = s.mode === 'career' && s.freeStash;
  const free: FreeStash = inCareer
    ? s.freeStash!
    : { gameSeed: s.gameSeed, stageIndex: s.stageIndex, ...activeWallet(s) };
  const career = s.career ? (inCareer ? { ...s.career, wallet: activeWallet(s) } : s.career) : null;
  return {
    version: SAVE_VERSION,
    gameId: s.gameId,
    driverName: s.driverName,
    gameSeed: free.gameSeed,
    money: free.money,
    stageIndex: free.stageIndex,
    records: s.records,
    carId: free.carId,
    ownedCars: free.ownedCars,
    upgrades: free.upgrades,
    ...(audio ? { audio } : {}),
    ...(career ? { career } : {}),
    updatedAt: now,
  };
}
