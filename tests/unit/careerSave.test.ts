import { afterEach, describe, expect, it } from 'vitest';
import { CAREER_SEED } from '@/game/career/CareerRegions';
import { retryFee } from '@/game/career/CareerProgress';
import { parseSaveFile, SAVE_VERSION } from '@/game/save/SaveFile';
import { backToHub, driveCareerStage, enterCareer, leaveCareer } from '@/state/careerActions';
import { snapshotSave, useGameStore } from '@/state/gameStore';

const v16 = {
  version: 16,
  gameId: 'CARR2345',
  driverName: 'Ada',
  gameSeed: 7,
  money: 5000,
  stageIndex: 12,
  records: { 0: { best: 90, splits: [45, 90] } },
  carId: 'coupe',
  ownedCars: ['hatchback', 'coupe'],
  upgrades: { engine: 2 },
  updatedAt: 1,
};

const finish = (stageIndex: number, time: number) =>
  useGameStore.getState().completeStage({
    stageIndex,
    time,
    splits: [time],
    prize: 1000,
    penalties: 0,
    hits: 0,
    airTime: 0,
    airBonus: 0,
    repairCost: 0,
    parTime: 100,
  });

afterEach(() => useGameStore.getState().leaveGame());

describe('Career save', () => {
  it('moves v16 saves to the current version with no Career yet', () => {
    const save = parseSaveFile(v16)!;
    expect(SAVE_VERSION).toBe(18);
    expect(save.version).toBe(18);
    expect(save.career).toBeUndefined();
    expect(save.money).toBe(5000);
  });

  it('clears v17 Career results set on the old circuit finales, keeping unlocks and trophies', () => {
    const run = { best: 90, splits: [90], attempts: 1 };
    const save = parseSaveFile({
      ...v16,
      version: 17,
      career: {
        wallet: { money: 10, carId: 'hatchback', ownedCars: ['hatchback'] },
        results: { 0: run, 8: run, 9: run, 19: run },
        unlocked: 1,
        trophies: [0],
        lastStage: 9,
      },
    })!;
    expect(save.version).toBe(18);
    expect(Object.keys(save.career!.results)).toEqual(['0', '8']);
    expect(save.career!.unlocked).toBe(1);
    expect(save.career!.trophies).toEqual([0]);
  });

  it('refuses a malformed Career section', () => {
    expect(parseSaveFile({ ...v16, version: 17, career: { wallet: 3 } })).toBeNull();
    expect(
      parseSaveFile({
        ...v16,
        version: 17,
        career: {
          wallet: { money: 0, carId: 'hatchback', ownedCars: [] },
          results: { 500: { best: 1, splits: [] } },
          unlocked: 0,
        },
      }),
    ).toBeNull();
  });

  it('keeps the Career’s wallet apart from free play’s, through a save round trip', () => {
    const store = useGameStore.getState();
    store.loadGame(parseSaveFile(v16)!);
    enterCareer();
    let s = useGameStore.getState();
    expect(s.mode).toBe('career');
    expect(s.gameSeed).toBe(CAREER_SEED);
    expect([s.money, s.carId, s.ownedCars]).toEqual([0, 'hatchback', ['hatchback']]);
    expect(s.careerView).toBe('hub');

    // Drive stage 1 and finish it: the prize lands in the Career's wallet; free play's records don't move.
    expect(driveCareerStage(1)).toBe(false);
    expect(driveCareerStage(0)).toBe(true);
    expect(useGameStore.getState().careerView).toBe('drive');
    finish(0, 95);
    s = useGameStore.getState();
    expect(s.money).toBe(1000);
    expect(s.career!.results[0]).toEqual({ best: 95, splits: [95], attempts: 1 });
    expect(s.records).toEqual(v16.records);

    // A retry pays the entry fee from the Career's money.
    expect(driveCareerStage(0)).toBe(true);
    expect(useGameStore.getState().money).toBe(1000 - retryFee(0, true));
    backToHub();
    expect(useGameStore.getState().careerView).toBe('hub');

    // Saved while in the Career, free play's place and wallet are the stashed ones.
    const snap = snapshotSave(useGameStore.getState(), 2)!;
    expect([snap.gameSeed, snap.stageIndex, snap.money, snap.carId]).toEqual([
      7,
      12,
      5000,
      'coupe',
    ]);
    expect(snap.career!.wallet.money).toBe(1000 - retryFee(0, true));
    const back = parseSaveFile(JSON.parse(JSON.stringify(snap)))!;
    expect(back.career).toEqual(snap.career);

    // Leaving the Career gives free play everything back.
    leaveCareer();
    s = useGameStore.getState();
    expect([s.mode, s.gameSeed, s.stageIndex, s.money, s.carId]).toEqual([
      'free',
      7,
      12,
      5000,
      'coupe',
    ]);
    expect(s.upgrades).toEqual({ engine: 2 });
    expect(snapshotSave(s, 3)!.career!.results[0]!.best).toBe(95);

    // Loading the saved game and entering the Career again restores its wallet and results.
    useGameStore.getState().loadGame(back);
    enterCareer();
    s = useGameStore.getState();
    expect(s.money).toBe(1000 - retryFee(0, true));
    expect(s.career!.results[0]!.best).toBe(95);
  });

  it('never charges more than the Career has', () => {
    useGameStore.getState().startGame('CARR2345', 'Ada');
    enterCareer();
    driveCareerStage(0);
    finish(0, 95);
    useGameStore.setState({ money: 20 });
    expect(driveCareerStage(0)).toBe(true);
    expect(useGameStore.getState().money).toBe(0);
  });

  it('leaves free play finishes in free play’s records', () => {
    useGameStore.getState().startGame('CARR2345', 'Ada');
    const r = finish(3, 80);
    expect(r.newRecord).toBe(true);
    expect(useGameStore.getState().records[3]!.best).toBe(80);
    expect(useGameStore.getState().career).toBeNull();
  });
});
