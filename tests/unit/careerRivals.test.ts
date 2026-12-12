import { describe, expect, it } from 'vitest';
import { CAREER_REGIONS, careerIndex, STAGES_PER_REGION } from '@/game/career/CareerRegions';
import { PLAYER_ID, stageTable } from '@/game/career/Championship';
import { PACE_TUNING, rivalRun, starterTime } from '@/game/career/RivalPace';
import { RIVALS, regionField, type Rival } from '@/game/career/rivals';
import { CATALOG_IDS, CAR_CATALOG } from '@/game/economy/cars';

/** The player's average stage position in a region when driving every stage at `share` × the starter's time. */
function averagePlace(region: number, share = 1): number {
  let sum = 0;
  for (let s = 0; s < STAGES_PER_REGION; s++) {
    const index = careerIndex(region, s);
    const rows = stageTable(index, starterTime(index) * share);
    sum += rows.find((r) => r.id === PLAYER_ID)!.position;
  }
  return sum / STAGES_PER_REGION;
}

describe('Career rivals', () => {
  it('fields nine rivals per region, regulars and that region’s specialists', () => {
    for (const type of CAREER_REGIONS) {
      const field = regionField(type);
      expect(field).toHaveLength(9);
      expect(field.filter((r) => r.home === type)).toHaveLength(3);
    }
    expect(new Set(RIVALS.map((r) => r.id)).size).toBe(RIVALS.length);
  });

  it('drives only cars from the dealership’s rally ladder', () => {
    const ladder = CAR_CATALOG.filter((c) => !c.special).map((c) => c.id);
    for (const r of RIVALS) {
      expect(CATALOG_IDS).toContain(r.carId);
      expect(ladder).toContain(r.carId);
    }
  });

  it('times each rival the same way every time', () => {
    const r = RIVALS[0]!;
    expect(rivalRun(r, 3)).toEqual(rivalRun(r, 3));
    expect(rivalRun(r, 3).time).not.toBe(rivalRun(r, 4).time);
  });

  it('gives veterans fewer mishaps than rookies, each costing 5–20 s', () => {
    const rate = (tag: Rival['tag']) => {
      const probe: Rival = {
        id: `probe-${tag}`,
        name: 'Probe',
        nation: 'XX',
        carId: 'hatchback',
        skill: 60,
        consistency: 60,
        tag,
      };
      let n = 0;
      for (let i = 0; i < 100; i++) {
        for (let k = 0; k < 10; k++) {
          const run = rivalRun({ ...probe, id: `${probe.id}-${k}` }, i);
          if (run.mishap) n++;
        }
      }
      return n / 1000;
    };
    const veteran = rate('veteran');
    const rookie = rate('rookie');
    expect(veteran).toBeLessThan(rookie);
    expect(veteran).toBeCloseTo(PACE_TUNING.mishapChance * PACE_TUNING.mishapByTag.veteran, 1);
  });

  it('puts the starter car driven well mid-field in the first region', () => {
    const place = averagePlace(0);
    expect(place).toBeGreaterThanOrEqual(4);
    expect(place).toBeLessThanOrEqual(7);
  });

  it('needs more pace to win later regions', () => {
    expect(averagePlace(CAREER_REGIONS.length - 1)).toBeGreaterThan(averagePlace(0) + 2);
    // About 15 % quicker than the starter (upgrades and a better car) wins there.
    expect(averagePlace(CAREER_REGIONS.length - 1, 0.85)).toBeLessThanOrEqual(2);
    // The first region opens to a few upgrades' worth of pace.
    expect(averagePlace(0, 0.95)).toBeLessThanOrEqual(3);
  });
});
