import { careerBrief, careerIndex, isFinale, regionType, STAGES_PER_REGION } from './CareerRegions';
import { rivalRun, type Mishap } from './RivalPace';
import { regionField } from './rivals';

/** Points per stage by finishing position, WRC style. */
export const STAGE_POINTS: readonly number[] = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
/** Extra points for the top five of a region's circuit finale. */
export const FINALE_BONUS: readonly number[] = [5, 4, 3, 2, 1];
/** The player's entrant id in every table. */
export const PLAYER_ID = 'player';

/** The best times that count: Career stage index → seconds. */
export type CareerBests = Readonly<Record<number, { readonly best: number }>>;

export interface StageRow {
  /** `PLAYER_ID` or a rival's id. */
  id: string;
  /** 1-based. */
  position: number;
  time: number;
  /** Seconds behind the stage winner (0 for the winner). */
  gap: number;
  /** Stage points plus any finale bonus. */
  points: number;
  /** A rival's puncture or spin on this stage, if they had one. */
  mishap: Mishap | null;
}

export interface StandingRow {
  id: string;
  /** 1-based. */
  position: number;
  points: number;
  wins: number;
  /** Places gained (positive) or lost since the standings before the latest stage; null on the first. */
  movement: number | null;
}

/** Points for finishing `position` (1-based) on Career stage `index`. */
export function pointsFor(index: number, position: number): number {
  const base = STAGE_POINTS[position - 1] ?? 0;
  return base + (isFinale(index) ? (FINALE_BONUS[position - 1] ?? 0) : 0);
}

/**
 * The stage's classification: the region's field and, when given, the
 * player's time. Equal times keep entry order, the player first.
 */
export function stageTable(index: number, playerTime: number | null): StageRow[] {
  const brief = careerBrief(index);
  const entries: { id: string; time: number; mishap: Mishap | null }[] = [];
  if (playerTime !== null) entries.push({ id: PLAYER_ID, time: playerTime, mishap: null });
  for (const rival of regionField(regionTypeOf(index))) {
    const run = rivalRun(rival, index, brief);
    entries.push({ id: rival.id, time: run.time, mishap: run.mishap });
  }
  const order = entries.map((e, i) => ({ e, i })).sort((a, b) => a.e.time - b.e.time || a.i - b.i);
  const lead = order[0]?.e.time ?? 0;
  return order.map(({ e }, k) => ({
    id: e.id,
    position: k + 1,
    time: e.time,
    gap: e.time - lead,
    points: pointsFor(index, k + 1),
    mishap: e.mishap,
  }));
}

/** The region's own stage type (a finale is a circuit, but its field is the region's). */
function regionTypeOf(index: number) {
  return regionType(Math.floor(index / STAGES_PER_REGION));
}

/** The region's stages the player has finished, up to and including stage `through` (0-based). */
function countedStages(region: number, bests: CareerBests, through: number): number[] {
  const out: number[] = [];
  for (let s = 0; s <= Math.min(through, STAGES_PER_REGION - 1); s++) {
    const index = careerIndex(region, s);
    if (bests[index] !== undefined) out.push(index);
  }
  return out;
}

function rank(region: number, bests: CareerBests, stages: readonly number[]) {
  const entrants = [PLAYER_ID, ...regionField(regionType(region)).map((r) => r.id)];
  const totals = new Map(entrants.map((id, order) => [id, { id, order, points: 0, wins: 0 }]));
  for (const index of stages) {
    for (const row of stageTable(index, bests[index]!.best)) {
      const t = totals.get(row.id)!;
      t.points += row.points;
      if (row.position === 1) t.wins++;
    }
  }
  return [...totals.values()].sort(
    (a, b) => b.points - a.points || b.wins - a.wins || a.order - b.order,
  );
}

/**
 * The region's championship over the stages the player has finished up to
 * stage `through` (all of them by default), each counted with the player's
 * best time; movement compares with the standings before the latest of them.
 */
export function standings(
  region: number,
  bests: CareerBests,
  through = STAGES_PER_REGION - 1,
): StandingRow[] {
  const stages = countedStages(region, bests, through);
  const now = rank(region, bests, stages);
  const before =
    stages.length > 1
      ? new Map(rank(region, bests, stages.slice(0, -1)).map((r, i) => [r.id, i]))
      : null;
  return now.map((r, i) => ({
    id: r.id,
    position: i + 1,
    points: r.points,
    wins: r.wins,
    movement: before ? before.get(r.id)! - i : null,
  }));
}

/** Whether the player has finished every stage of the region. */
export function regionComplete(region: number, bests: CareerBests): boolean {
  return countedStages(region, bests, STAGES_PER_REGION - 1).length === STAGES_PER_REGION;
}

/** The player's place in the region's championship once it is complete; null before. */
export function regionFinish(region: number, bests: CareerBests): number | null {
  if (!regionComplete(region, bests)) return null;
  return standings(region, bests).find((r) => r.id === PLAYER_ID)!.position;
}
