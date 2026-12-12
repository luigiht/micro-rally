import { describe, expect, it } from 'vitest';
import { careerIndex, STAGES_PER_REGION } from '@/game/career/CareerRegions';
import {
  FINALE_BONUS,
  PLAYER_ID,
  pointsFor,
  regionComplete,
  regionFinish,
  stageTable,
  standings,
  STAGE_POINTS,
} from '@/game/career/Championship';
import {
  feeCharged,
  newCareer,
  recordFinish,
  retryFee,
  stageOpen,
  type CareerProgress,
} from '@/game/career/CareerProgress';
import { rivalRun } from '@/game/career/RivalPace';
import { regionField } from '@/game/career/rivals';

/** A time that wins stage `index` outright, or loses it. */
const winning = (i: number) => Math.min(...stageTable(i, null).map((r) => r.time)) - 1;
const losing = (i: number) => Math.max(...stageTable(i, null).map((r) => r.time)) + 30;

function drive(progress: CareerProgress, region: number, time: (i: number) => number) {
  let p = progress;
  const outcomes = [];
  for (let s = 0; s < STAGES_PER_REGION; s++) {
    const out = recordFinish(p, careerIndex(region, s), time(careerIndex(region, s)), []);
    outcomes.push(out);
    p = out.progress;
  }
  return { progress: p, outcomes };
}

describe('Career championship', () => {
  it('scores WRC points, with a bonus on the circuit finale', () => {
    expect(STAGE_POINTS).toEqual([25, 18, 15, 12, 10, 8, 6, 4, 2, 1]);
    expect(pointsFor(careerIndex(0, 0), 1)).toBe(25);
    expect(pointsFor(careerIndex(0, 0), 10)).toBe(1);
    expect(pointsFor(careerIndex(0, 9), 1)).toBe(25 + FINALE_BONUS[0]!);
    expect(pointsFor(careerIndex(0, 9), 6)).toBe(8);
  });

  it('classifies the field with gaps to the winner', () => {
    const rows = stageTable(0, winning(0));
    expect(rows).toHaveLength(10);
    expect(rows[0]!.id).toBe(PLAYER_ID);
    expect(rows[0]!.gap).toBe(0);
    for (let k = 1; k < rows.length; k++) {
      expect(rows[k]!.time).toBeGreaterThanOrEqual(rows[k - 1]!.time);
      expect(rows[k]!.gap).toBeCloseTo(rows[k]!.time - rows[0]!.time);
    }
    const rival = regionField('pinewood')[0]!;
    expect(rows.find((r) => r.id === rival.id)!.time).toBe(rivalRun(rival, 0).time);
  });

  it('sums the stages driven so far and shows who moved', () => {
    let p = newCareer();
    p = recordFinish(p, 0, winning(0), []).progress;
    const first = standings(0, p.results);
    expect(first[0]).toMatchObject({ id: PLAYER_ID, points: 25, wins: 1, movement: null });
    p = recordFinish(p, 1, losing(1), []).progress;
    const second = standings(0, p.results);
    const me = second.find((r) => r.id === PLAYER_ID)!;
    expect(me.points).toBe(25 + 1);
    expect(me.movement).toBe(1 - me.position);
    expect(second.reduce((n, r) => n + r.points, 0)).toBe(2 * STAGE_POINTS.reduce((a, b) => a + b));
  });

  it('keeps the best time and counts every run', () => {
    let p = newCareer();
    p = recordFinish(p, 0, 100, [50]).progress;
    const slower = recordFinish(p, 0, 110, [55]);
    expect(slower.newRecord).toBe(false);
    expect(slower.progress.results[0]).toEqual({ best: 100, splits: [50], attempts: 2 });
    const faster = recordFinish(slower.progress, 0, 90, [45]);
    expect(faster.newRecord).toBe(true);
    expect(faster.previousBest).toBe(100);
    expect(faster.progress.results[0]).toEqual({ best: 90, splits: [45], attempts: 3 });
  });

  it('opens stages in order and the next region for a top-three finish, with a trophy for a win', () => {
    const p0 = newCareer();
    expect(stageOpen(p0, 0)).toBe(true);
    expect(stageOpen(p0, 1)).toBe(false);
    expect(stageOpen(p0, careerIndex(1, 0))).toBe(false);

    const lost = drive(p0, 0, losing);
    expect(regionComplete(0, lost.progress.results)).toBe(true);
    expect(regionFinish(0, lost.progress.results)).toBe(10);
    expect(lost.progress.unlocked).toBe(0);
    expect(lost.progress.trophies).toEqual([]);

    const won = drive(p0, 0, winning);
    expect(regionFinish(0, won.progress.results)).toBe(1);
    expect(won.progress.unlocked).toBe(1);
    expect(won.progress.trophies).toEqual([0]);
    expect(won.outcomes.at(-1)).toMatchObject({ unlockedRegion: 1, trophy: 0 });
    expect(won.outcomes.slice(0, -1).every((o) => o.unlockedRegion === null)).toBe(true);
    expect(stageOpen(won.progress, careerIndex(1, 0))).toBe(true);
  });

  it('charges a retry fee only once a stage has a result, and never more than the player has', () => {
    expect(retryFee(0, false)).toBe(0);
    const fee = retryFee(0, true);
    expect(fee).toBeGreaterThan(50);
    expect(fee).toBeLessThan(400);
    expect(fee % 10).toBe(0);
    expect(feeCharged(fee, 1e6)).toBe(fee);
    expect(feeCharged(fee, 30)).toBe(30);
    expect(feeCharged(fee, 0)).toBe(0);
  });
});
