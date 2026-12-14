import { parseAudioSettings, type AudioSettings } from '../audio/AudioSettings';
import type { CareerProgress } from '../career/CareerProgress';
import { isFinale } from '../career/CareerRegions';
import { parseCareer } from '../career/CareerSave';
import { sanitizeUpgrades, type UpgradeLevels } from '../economy/upgrades';
import { isCatalogCar, RETIRED_CARS, type CatalogCarId } from '../economy/cars';
import {
  isCityStage,
  rallyIndex,
  STAGE_TYPES,
  stageSlot,
  type StageTypeId,
} from '../stage/regions';
import { stageHasTown } from '../stage/StageGenerator';
import { isValidGameId } from './GameId';

export interface StageRecord {
  best: number;
  splits: number[];
}

export const SAVE_VERSION = 18;
export const DRIVER_NAME_MAX = 24;

/** Everything needed to resume a game. Nothing personal beyond the driver name. */
export interface SaveFile {
  version: typeof SAVE_VERSION;
  gameId: string;
  driverName: string;
  gameSeed: number;
  money: number;
  stageIndex: number;
  records: Record<number, StageRecord>;
  carId: CatalogCarId;
  ownedCars: CatalogCarId[];
  upgrades: UpgradeLevels;
  /** The player's sound settings, so they follow the Game ID; absent on saves made before. */
  audio?: AudioSettings;
  /** Career progress and its own wallet (v17); absent until the player first opens Career. */
  career?: CareerProgress;
  /** ms since epoch; newest wins when local and online copies differ. */
  updatedAt: number;
}

/** Trim, collapse inner whitespace, cap length. */
export function sanitizeDriverName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, DRIVER_NAME_MAX);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function finite(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function parseRecords(v: unknown): Record<number, StageRecord> | null {
  if (!isRecord(v)) return null;
  const out: Record<number, StageRecord> = {};
  for (const [key, rec] of Object.entries(v)) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0 || !isRecord(rec)) return null;
    if (!finite(rec.best) || !Array.isArray(rec.splits) || !rec.splits.every(finite)) return null;
    out[index] = { best: rec.best, splits: [...(rec.splits as number[])] };
  }
  return out;
}

/** v1 saves predate the garage: they drove the hatchback with no upgrades. */
function migrateV1(raw: Record<string, unknown>): Record<string, unknown> {
  return { ...raw, version: 2, carId: 'hatchback', ownedCars: ['hatchback'], upgrades: {} };
}

/** Every tenth stage, the circuits' slot before the cities claimed the clashes (v7). */
function isCircuitStage(index: number): boolean {
  return index % 10 === 9;
}

/**
 * v2 saves predate the circuits: every tenth stage was an
 * open road then, and a best time set there says nothing about the race
 * that stands in its place now, so those records are dropped.
 */
function migrateV2(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => !isCircuitStage(Number(key))),
  );
  return { ...raw, version: 3, records: kept };
}

type LegacyRegionId = 'forest' | 'coast' | 'desert' | 'alpine' | 'urban' | 'arctic';
type LegacyStageId = LegacyRegionId | 'circuit';

/** The twelve-stage region cycle of v2–v4 saves, which v5's fifteen-stage cycle with the cities replaced. */
const CYCLE_V4: readonly LegacyRegionId[] = [
  'forest',
  'forest',
  'alpine',
  'alpine',
  'coast',
  'forest',
  'desert',
  'coast',
  'alpine',
  'coast',
  'desert',
  'desert',
];

/** A Coast stage of the v4 cycle (never a circuit). */
function isCoastStage(index: number): boolean {
  return !isCircuitStage(index) && CYCLE_V4[index % CYCLE_V4.length] === 'coast';
}

/** The fifteen-stage cycle of v5 saves, which v6's eighteen-stage cycle with the Arctic replaced. */
const CYCLE_V5: readonly LegacyRegionId[] = [
  'forest',
  'forest',
  'alpine',
  'alpine',
  'coast',
  'forest',
  'urban',
  'desert',
  'alpine',
  'desert',
  'urban',
  'coast',
  'urban',
  'coast',
  'desert',
];

/** The eighteen-stage cycle of v6 saves, which v7's fixed city and circuit slots and rally mix replaced. */
const CYCLE_V6: readonly LegacyRegionId[] = [
  'forest',
  'forest',
  'alpine',
  'arctic',
  'coast',
  'forest',
  'urban',
  'desert',
  'alpine',
  'alpine',
  'urban',
  'coast',
  'urban',
  'arctic',
  'desert',
  'coast',
  'desert',
  'arctic',
];

/** A stage whose region differs between two cycles (never a circuit, which sits outside both). */
function regionChanged(
  index: number,
  from: readonly LegacyRegionId[],
  to: readonly LegacyRegionId[],
): boolean {
  return !isCircuitStage(index) && from[index % from.length] !== to[index % to.length];
}

/**
 * v3 saves predate the per-stage coast roads (mirrored shores, their own bays
 * and headlands): every Coast stage drives a different road now, so the best
 * times set there are dropped, as the circuits' were.
 */
function migrateV3(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => !isCoastStage(Number(key))),
  );
  return { ...raw, version: 4, records: kept };
}

/**
 * v4 saves predate the cities: the region cycle grew from twelve stages to
 * fifteen, so from stage 7 on many indices are another region's road now
 * (the first city stands where the first Desert was). Records at every index
 * whose region changed are dropped; the rest keep their meaning.
 */
function migrateV4(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => !regionChanged(Number(key), CYCLE_V4, CYCLE_V5)),
  );
  return { ...raw, version: 5, records: kept };
}

/**
 * v5 saves predate the Arctic: the region cycle grew from fifteen stages to
 * eighteen, so from stage 4 on many indices are another region's road now
 * (the first Arctic stands where the second Alpine was). Records at every
 * index whose region changed are dropped; the rest keep their meaning.
 */
function migrateV5(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => !regionChanged(Number(key), CYCLE_V5, CYCLE_V6)),
  );
  return { ...raw, version: 6, records: kept };
}

/**
 * v6 saves predate the fixed schedule: a city every ninth stage, a circuit
 * every tenth (the city keeping any clash) and a seven-stage rally mix
 * between them with Forest's surface fixed per slot. Records are kept only
 * where the stage is still the same region; Forest's are dropped too, since
 * a Forest stage's surface was drawn before and is fixed now.
 */
function migrateV6(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => {
      const index = Number(key);
      const before = isCircuitStage(index) ? 'circuit' : CYCLE_V6[index % CYCLE_V6.length];
      const now = stageSlotV13(index);
      const previousRegion: Readonly<Record<StageTypeIdV13, LegacyStageId>> = {
        arctic: 'arctic',
        circuit: 'circuit',
        autumnal: 'forest',
        pinewood: 'forest',
        alpine: 'alpine',
        forest: 'forest',
        urban: 'urban',
        coastal: 'coast',
        desert: 'desert',
      };
      const oldSurfaceWasFixed = now === 'autumnal' || now === 'pinewood' || now === 'forest';
      return previousRegion[now] === before && !oldSurfaceWasFixed;
    }),
  );
  return { ...raw, version: 7, records: kept };
}

/** v9 lays every city on a street map with a tram loop: the old cities' roads are gone, and so are their records. */
function migrateV8(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => stageSlotV13(Number(key)) !== 'urban'),
  );
  return { ...raw, version: 9, records: kept };
}

/** v11 squares every city corner (tighter arcs) and draws two- and four-lane streets only: the cities' records go again. */
function migrateV10(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => stageSlotV13(Number(key)) !== 'urban'),
  );
  return { ...raw, version: 11, records: kept };
}

/** v13 lays jumps on the Greenvale roads and ridges and knolls under the Alpine passes: both types' records go. */
function migrateV12(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => {
      const slot = stageSlotV13(Number(key));
      return slot !== 'forest' && slot !== 'alpine';
    }),
  );
  return { ...raw, version: 13, records: kept };
}

/** v12 reroutes every Greenvale stage over the mountains, hairpin stacks and all: their records go. */
function migrateV11(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => stageSlotV13(Number(key)) !== 'forest'),
  );
  return { ...raw, version: 12, records: kept };
}

/** v10 plans every city with two or three roundabouts and a tram loop it crosses four times: new routes, so the cities' records go. */
function migrateV9(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => stageSlotV13(Number(key)) !== 'urban'),
  );
  return { ...raw, version: 10, records: kept };
}

/** v8 fixes Alpine stages to snow; prior Alpine records may be for tarmac. */
function migrateV7(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => stageSlotV13(Number(key)) !== 'alpine'),
  );
  return { ...raw, version: 8, records: kept };
}

/** The stage types before Lakeland joined the rally mix (v13 and older). */
type StageTypeIdV13 = Exclude<StageTypeId, 'lakeland' | 'moorland' | 'savanna'>;
/** The stage types before Moorland joined the rally mix (v14 and older). */
type StageTypeIdV14 = Exclude<StageTypeId, 'moorland' | 'savanna'>;
/** The stage types before Savanna joined the rally mix (v15 and older). */
type StageTypeIdV15 = Exclude<StageTypeId, 'savanna'>;

/** The seven-type rally mix of v7–v13, frozen so the migrations up to v13 keep their meaning. */
const RALLY_CYCLE_V13: readonly StageTypeIdV13[] = [
  'pinewood',
  'alpine',
  'forest',
  'coastal',
  'arctic',
  'autumnal',
  'desert',
];

/** What stage `index` was in v7–v13: the same cities and circuits, the seven-type mix between them. */
function stageSlotV13(index: number): StageTypeIdV13 {
  const rally = rallyIndex(index);
  if (rally === null) return isCityStage(index) ? 'urban' : 'circuit';
  return RALLY_CYCLE_V13[rally % RALLY_CYCLE_V13.length]!;
}

/** The eight-type rally mix of v14, frozen so the migrations up to v14 keep their meaning. */
const RALLY_CYCLE_V14: readonly StageTypeIdV14[] = [...RALLY_CYCLE_V13, 'lakeland'];

/** What stage `index` was in v14: the same cities and circuits, the eight-type mix between them. */
function stageSlotV14(index: number): StageTypeIdV14 {
  const rally = rallyIndex(index);
  if (rally === null) return isCityStage(index) ? 'urban' : 'circuit';
  return RALLY_CYCLE_V14[rally % RALLY_CYCLE_V14.length]!;
}

/** Whether stage `index` carried a town in v14: every third rally stage, of a type that builds them. */
function townV14(index: number): boolean {
  const rally = rallyIndex(index);
  return rally !== null && rally % 3 === 2 && STAGE_TYPES[stageSlotV14(index)].towns;
}

/**
 * v14 adds Lakeland at the end of the rally mix, which grows from seven
 * types to eight: from the first Lakeland on, many stages are another
 * type's road now. Records are kept only where the stage is still the same
 * type, and none on a circuit: every circuit's lap was laid out anew, curvier.
 */
function migrateV13(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => {
      const slot = stageSlotV14(Number(key));
      return slot !== 'circuit' && stageSlotV13(Number(key)) === slot;
    }),
  );
  return { ...raw, version: 14, records: kept };
}

/**
 * v15 adds Moorland at the end of the rally mix, which grows from eight
 * types to nine: from the first Moorland on, many stages are another type's
 * road now, and from the second time round the mix on, the towns stand on
 * other stages (`hasTown`). Records are kept only where the stage is still
 * the same type, with or without its town as before.
 */
function migrateV14(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => {
      const index = Number(key);
      const slot = stageSlotV15(index);
      // The towns step on each time round the nine-type mix (`hasTown`): a stage that gained
      // or lost its village is another road too.
      return slot === stageSlotV14(index) && townV14(index) === townV15(index);
    }),
  );
  return { ...raw, version: 15, records: kept };
}

/** The nine-type rally mix of v15, frozen so the migrations up to v15 keep their meaning. */
const RALLY_CYCLE_V15: readonly StageTypeIdV15[] = [...RALLY_CYCLE_V14, 'moorland'];

/** What stage `index` was in v15: the same cities and circuits, the nine-type mix between them. */
function stageSlotV15(index: number): StageTypeIdV15 {
  const rally = rallyIndex(index);
  if (rally === null) return isCityStage(index) ? 'urban' : 'circuit';
  return RALLY_CYCLE_V15[rally % RALLY_CYCLE_V15.length]!;
}

/**
 * Whether stage `index` carried a town in v15: every third rally stage, the
 * towns stepping on by one each time round the nine-type mix, on a type that
 * builds them.
 */
function townV15(index: number): boolean {
  const rally = rallyIndex(index);
  if (rally === null) return false;
  const shift = Math.floor(rally / RALLY_CYCLE_V15.length);
  return (rally + shift) % 3 === 2 && STAGE_TYPES[stageSlotV15(index)].towns;
}

/**
 * v16 adds Savanna at the end of the rally mix, which grows from nine types
 * to ten: from the first Savanna on, many stages are another type's road,
 * and the towns no longer step round the mix (ten is no multiple of three).
 * Records are kept only where the stage is still the same type, with or
 * without its town as before.
 */
function migrateV15(raw: Record<string, unknown>): Record<string, unknown> {
  const records = isRecord(raw.records) ? raw.records : {};
  const kept = Object.fromEntries(
    Object.entries(records).filter(([key]) => {
      const index = Number(key);
      return stageSlot(index) === stageSlotV15(index) && townV15(index) === stageHasTown(index);
    }),
  );
  return { ...raw, version: 16, records: kept };
}

/** v17 adds the Career, kept apart from free play; a v16 save simply has none yet. */
function migrateV16(raw: Record<string, unknown>): Record<string, unknown> {
  return { ...raw, version: 17 };
}

/**
 * v18 drops the circuit from the Career: every region's finale (stage 10)
 * is the region's own road now, so a Career result on a finale was set on a
 * circuit and is cleared. Unlocked regions and trophies stay won.
 */
function migrateV17(raw: Record<string, unknown>): Record<string, unknown> {
  if (!isRecord(raw.career) || !isRecord(raw.career.results)) return { ...raw, version: 18 };
  const results = Object.fromEntries(
    Object.entries(raw.career.results).filter(([key]) => !isFinale(Number(key))),
  );
  return { ...raw, version: 18, career: { ...raw.career, results } };
}

function parseCurrent(raw: Record<string, unknown>): SaveFile | null {
  if (typeof raw.gameId !== 'string' || !isValidGameId(raw.gameId)) return null;
  if (typeof raw.driverName !== 'string') return null;
  if (!finite(raw.gameSeed) || !finite(raw.money) || !finite(raw.stageIndex)) return null;
  if (!finite(raw.updatedAt)) return null;
  const records = parseRecords(raw.records ?? {});
  if (!records) return null;
  if (!Array.isArray(raw.ownedCars) || !isRecord(raw.upgrades ?? {})) return null;
  const owned = raw.ownedCars.filter(
    (c): c is CatalogCarId => typeof c === 'string' && isCatalogCar(c),
  );
  if (!owned.includes('hatchback')) owned.unshift('hatchback');
  const carId =
    typeof raw.carId === 'string' && isCatalogCar(raw.carId) && owned.includes(raw.carId)
      ? raw.carId
      : 'hatchback';
  // A car taken out of the game is dropped from the garage above and its price paid back, once.
  const career = raw.career === undefined ? undefined : parseCareer(raw.career);
  if (career === null) return null;
  const refund = [...new Set(raw.ownedCars)].reduce<number>(
    (sum, c) => sum + (typeof c === 'string' ? (RETIRED_CARS[c]?.refund ?? 0) : 0),
    0,
  );
  return {
    version: SAVE_VERSION,
    gameId: raw.gameId,
    driverName: sanitizeDriverName(raw.driverName),
    gameSeed: raw.gameSeed >>> 0,
    money: Math.max(0, Math.round(raw.money)) + refund,
    stageIndex: Math.max(0, Math.floor(raw.stageIndex)),
    records,
    carId,
    ownedCars: [...new Set(owned)],
    upgrades: sanitizeUpgrades((raw.upgrades ?? {}) as Record<string, unknown>),
    ...(raw.audio !== undefined ? { audio: parseAudioSettings(raw.audio) } : {}),
    ...(career ? { career } : {}),
    updatedAt: raw.updatedAt,
  };
}

/**
 * Validate (and, for older versions, migrate) parsed JSON into a SaveFile.
 * Returns null for anything malformed rather than throwing: a bad save must
 * never take the game down.
 */
export function parseSaveFile(data: unknown): SaveFile | null {
  if (!isRecord(data)) return null;
  let raw = data;
  if (raw.version === 1) raw = migrateV1(raw);
  if (raw.version === 2) raw = migrateV2(raw);
  if (raw.version === 3) raw = migrateV3(raw);
  if (raw.version === 4) raw = migrateV4(raw);
  if (raw.version === 5) raw = migrateV5(raw);
  if (raw.version === 6) raw = migrateV6(raw);
  if (raw.version === 7) raw = migrateV7(raw);
  if (raw.version === 8) raw = migrateV8(raw);
  if (raw.version === 9) raw = migrateV9(raw);
  if (raw.version === 10) raw = migrateV10(raw);
  if (raw.version === 11) raw = migrateV11(raw);
  if (raw.version === 12) raw = migrateV12(raw);
  if (raw.version === 13) raw = migrateV13(raw);
  if (raw.version === 14) raw = migrateV14(raw);
  if (raw.version === 15) raw = migrateV15(raw);
  if (raw.version === 16) raw = migrateV16(raw);
  if (raw.version === 17) raw = migrateV17(raw);
  if (raw.version === SAVE_VERSION) return parseCurrent(raw);
  return null;
}

/** Newest of the given saves, ignoring nulls. */
export function newestSave(...saves: readonly (SaveFile | null)[]): SaveFile | null {
  let best: SaveFile | null = null;
  for (const s of saves) if (s && (!best || s.updatedAt > best.updatedAt)) best = s;
  return best;
}
