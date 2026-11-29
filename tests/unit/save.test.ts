import { describe, expect, it } from 'vitest';
import { DEFAULT_AUDIO } from '@/game/audio/AudioSettings';
import { createGameId, formatGameId, isValidGameId, normalizeGameId } from '@/game/save/GameId';
import {
  newestSave,
  parseSaveFile,
  sanitizeDriverName,
  SAVE_VERSION,
  type SaveFile,
} from '@/game/save/SaveFile';
import { snapshotSave, useGameStore } from '@/state/gameStore';

describe('GameId', () => {
  it('generates 8 valid Crockford chars from the random source', () => {
    const id = createGameId((n) => Uint8Array.from({ length: n }, (_, i) => i * 37));
    expect(id).toHaveLength(8);
    expect(isValidGameId(id)).toBe(true);
    expect(createGameId()).not.toBe(createGameId());
  });

  it('normalizes separators, case and look-alike letters', () => {
    expect(normalizeGameId(' ab1o-il7u ')).toBe('AB10117V');
    expect(normalizeGameId('abcd-efgh-extra')).toBe('ABCDEFGH');
    expect(isValidGameId('ABCDEFGH')).toBe(true);
    expect(isValidGameId('ABCDEFG')).toBe(false);
    expect(isValidGameId('ABCDEFGI')).toBe(false);
  });

  it('formats partial and full IDs for display', () => {
    expect(formatGameId('abc')).toBe('ABC');
    expect(formatGameId('abcde')).toBe('ABCD-E');
    expect(formatGameId('ABCDEFGH')).toBe('ABCD-EFGH');
  });
});

const VALID: SaveFile = {
  version: SAVE_VERSION,
  gameId: 'ABCD2345',
  driverName: 'Ada',
  gameSeed: 42,
  money: 1500,
  stageIndex: 2,
  records: { 0: { best: 95.2, splits: [20, 40, 60] } },
  carId: 'hatchback',
  ownedCars: ['hatchback'],
  upgrades: {},
  updatedAt: 1_700_000_000_000,
};

describe('SaveFile', () => {
  it('round-trips through JSON', () => {
    expect(parseSaveFile(JSON.parse(JSON.stringify(VALID)))).toEqual(VALID);
  });

  it('rejects malformed input instead of throwing', () => {
    expect(parseSaveFile(null)).toBeNull();
    expect(parseSaveFile({ ...VALID, version: 99 })).toBeNull();
    expect(parseSaveFile({ ...VALID, gameId: 'short' })).toBeNull();
    expect(parseSaveFile({ ...VALID, money: 'lots' })).toBeNull();
    expect(parseSaveFile({ ...VALID, records: { 0: { best: 1, splits: ['x'] } } })).toBeNull();
    expect(parseSaveFile({ ...VALID, records: { '-1': { best: 1, splits: [] } } })).toBeNull();
  });

  it('clamps and sanitizes values', () => {
    const s = parseSaveFile({ ...VALID, money: -5.7, stageIndex: 3.9, driverName: '  A   B  ' })!;
    expect(s.money).toBe(0);
    expect(s.stageIndex).toBe(3);
    expect(s.driverName).toBe('A B');
    expect(sanitizeDriverName('x'.repeat(40))).toHaveLength(24);
  });

  it('pays back a retired car once and puts its driver back in the Rally Hatch', () => {
    const owner = { ...VALID, carId: 'satory', ownedCars: ['hatchback', 'wrc', 'satory'] };
    const s = parseSaveFile(JSON.parse(JSON.stringify(owner)))!;
    expect(s.money).toBe(VALID.money + 23500);
    expect(s.ownedCars).toEqual(['hatchback', 'wrc']);
    expect(s.carId).toBe('hatchback');
    // The parsed save no longer owns it, so loading it again pays nothing more.
    expect(parseSaveFile(JSON.parse(JSON.stringify(s)))!.money).toBe(s.money);
  });

  it('picks the newest save', () => {
    const older = { ...VALID, updatedAt: 1 };
    const newer = { ...VALID, updatedAt: 2 };
    expect(newestSave(older, null, newer)).toBe(newer);
    expect(newestSave(null, null)).toBeNull();
  });

  it('migrates v7 records after Alpine becomes fixed to snow', () => {
    const records = {
      0: { best: 90, splits: [] },
      1: { best: 91, splits: [] },
      2: { best: 92, splits: [] },
      3: { best: 93, splits: [] },
    };
    const migrated = parseSaveFile({ ...VALID, version: 7, records })!;
    expect(migrated.version).toBe(SAVE_VERSION);
    // Stage 1's Alpine record goes at v8, stage 2's Greenvale record at v12 (new roads).
    expect(migrated.records).toEqual({
      0: records[0],
      3: records[3],
    });
  });

  it('migrates v6 saves through the fixed-surface and stage-type changes', () => {
    const migrated = parseSaveFile({ ...VALID, version: 6, records: {} })!;
    expect(migrated.version).toBe(SAVE_VERSION);
    expect(migrated.records).toEqual({});
  });
});

describe('gameStore persistence', () => {
  it('snapshots progress and restores it', () => {
    const store = useGameStore.getState();
    expect(snapshotSave(store)).toBeNull();
    store.startGame('ABCD2345', 'Ada');
    useGameStore.getState().completeStage({
      stageIndex: 0,
      time: 90,
      splits: [30, 60],
      prize: 400,
      penalties: 0,
      hits: 0,
      airTime: 2,
      airBonus: 100,
      repairCost: 50,
      parTime: 100,
    });
    const snap = snapshotSave(useGameStore.getState(), 123)!;
    expect(snap).toMatchObject({
      gameId: 'ABCD2345',
      driverName: 'Ada',
      money: 450,
      updatedAt: 123,
    });
    expect(snap.records[0]!.best).toBe(90);

    useGameStore.getState().leaveGame();
    expect(useGameStore.getState().gameId).toBeNull();
    useGameStore.getState().loadGame(snap, 'Grace');
    const s = useGameStore.getState();
    expect(s.money).toBe(450);
    expect(s.driverName).toBe('Grace');
    expect(s.gameSeed).toBe(snap.gameSeed);
  });
});

describe('sound settings in the save', () => {
  const base = {
    gameId: 'ABCD2345',
    driverName: 'Ada',
    gameSeed: 1,
    money: 0,
    stageIndex: 0,
    records: {},
    carId: 'hatchback' as const,
    ownedCars: ['hatchback' as const],
    upgrades: {},
  };

  it('keeps the player’s sound settings with the Game ID through a round trip', () => {
    const audio = {
      ...DEFAULT_AUDIO,
      ambient: 0.3,
      on: { ...DEFAULT_AUDIO.on, music: false },
      musicWhileDriving: false,
    };
    const snap = snapshotSave(base, 5, audio)!;
    expect(snap.audio).toEqual(audio);
    expect(parseSaveFile(JSON.parse(JSON.stringify(snap)))?.audio).toEqual(audio);
  });

  it('loads saves made before sound settings were kept, without inventing any', () => {
    const snap = snapshotSave(base, 5)!;
    expect('audio' in snap).toBe(false);
    expect(parseSaveFile(JSON.parse(JSON.stringify(snap)))).not.toHaveProperty('audio');
  });

  it('cleans up bad sound settings rather than rejecting the save', () => {
    const raw = { ...snapshotSave(base, 5)!, audio: { master: 9, on: 'x' } };
    const parsed = parseSaveFile(JSON.parse(JSON.stringify(raw)));
    expect(parsed?.audio?.master).toBe(1);
    expect(parsed?.audio?.on.music).toBe(true);
  });
});
