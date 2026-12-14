import { describe, expect, it } from 'vitest';
import {
  CAREER_REGIONS,
  CAREER_SEED,
  CAREER_STAGES,
  careerBrief,
  careerIndex,
  careerSlot,
  isFinale,
  STAGES_PER_REGION,
} from '@/game/career/CareerRegions';
import { RALLY_CYCLE, STAGE_TYPES } from '@/game/stage/regions';
import { generateStage, stageBrief } from '@/game/stage/StageGenerator';

describe('Career schedule', () => {
  it('has one region per rally stage type, ten stages each', () => {
    expect([...CAREER_REGIONS].sort()).toEqual([...RALLY_CYCLE].sort());
    expect(CAREER_STAGES).toBe(100);
    expect(CAREER_REGIONS[0]).toBe('pinewood');
    expect(CAREER_REGIONS.at(-1)).toBe('desert');
  });

  it('runs the region type on every stage, never a circuit: villages on 3, 6 and 9 where it builds them, the long road on 6', () => {
    CAREER_REGIONS.forEach((type, region) => {
      for (let stage = 0; stage < STAGES_PER_REGION; stage++) {
        const slot = careerSlot(careerIndex(region, stage));
        expect(slot.stageType).toBe(type);
        expect(slot.town).toBe(STAGE_TYPES[type].towns && [2, 5, 8].includes(stage));
        expect(isFinale(careerIndex(region, stage))).toBe(stage === 9);
      }
      const scales = Array.from(
        { length: STAGES_PER_REGION },
        (_, s) => careerSlot(careerIndex(region, s)).lengthScale!,
      );
      expect(Math.max(...scales)).toBe(scales[5]);
      expect(scales[8]).toBeGreaterThan(scales[0]!);
      expect(scales[9]).toBe(scales[8]);
    });
  });

  it('names every stage of a region differently, on the hub and on the road alike', () => {
    CAREER_REGIONS.forEach((_, region) => {
      const names = Array.from(
        { length: STAGES_PER_REGION },
        (_, s) => careerBrief(careerIndex(region, s)).name,
      );
      expect(new Set(names).size).toBe(STAGES_PER_REGION);
    });
    const finale = careerIndex(0, 9);
    expect(generateStage(CAREER_SEED, finale, careerSlot(finale)).name).toBe(
      careerBrief(finale).name,
    );
  });

  it('steps the difficulty loop up with the region', () => {
    const loops = CAREER_REGIONS.map((_, r) => careerSlot(careerIndex(r, 0)).loop);
    expect(loops[0]).toBe(0);
    expect(loops.at(-1)).toBe(4);
    for (let r = 1; r < loops.length; r++) expect(loops[r]).toBeGreaterThanOrEqual(loops[r - 1]!);
  });

  it('builds the same stages every time (every player shares the Career)', () => {
    for (const index of [0, 5, 9, 47, 99]) {
      const a = careerBrief(index);
      expect(a.index).toBe(index);
      expect(a.length).toBeGreaterThan(0);
      expect(stageBrief(CAREER_SEED, index, careerSlot(index))).toEqual(a);
    }
  });

  it('leaves free play’s calendar exactly as it was', () => {
    // Pinned before the Career's `lengthScale` existed.
    const pinned = [
      [1996, 133],
      [1417, 123],
      [1590, 117],
      [1470, 88],
      [1822, 139],
      [1567, 135],
      [2348, 163],
      [2501, 171],
      [1938, 133],
      [6887, 291],
      [2344, 172],
      [2549, 188],
    ];
    pinned.forEach(([length, par], i) => {
      const b = stageBrief(1, i);
      expect([b.length, b.parTime]).toEqual([length, par]);
    });
  });
});
