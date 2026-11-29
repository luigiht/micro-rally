import type { StageTypeId, Weather } from '../stage/regions';

/** Continuous layers: shaped noise that runs the whole stage. */
export type BedKind =
  'wind' | 'gusts' | 'leaves' | 'surf' | 'lapping' | 'rain' | 'cityHum' | 'hum' | 'insects';

/**
 * Occasional sounds dropped at a random spot round the listener: a tram's
 * bell in the city, thunder in the rain (a CC0 recording). Birds, animals
 * and bells come only from the field recordings, never synthesised.
 */
export type CallKind = 'tramBell' | 'thunder';

export interface Bed {
  kind: BedKind;
  level: number;
}

export interface Call {
  kind: CallKind;
  /** Average calls per minute. */
  perMinute: number;
  level: number;
}

/** The CC0 field recordings in `public/audio/ambience/` (see CREDITS.md). */
export type RecordingId =
  | 'forest'
  | 'alpine'
  | 'arctic'
  | 'coastal'
  | 'desert'
  | 'savanna-night'
  | 'moorland'
  | 'lakeland'
  | 'urban'
  | 'rain'
  | 'night'
  | 'crowd'
  | 'cheer';

export const RECORDING_IDS: readonly RecordingId[] = [
  'forest',
  'alpine',
  'arctic',
  'coastal',
  'desert',
  'savanna-night',
  'moorland',
  'lakeland',
  'urban',
  'rain',
  'night',
  'crowd',
  'cheer',
];

/** Where a recording is served from. */
export function recordingUrl(id: RecordingId): string {
  return `/audio/ambience/${id}.m4a`;
}

/**
 * A looping field recording over the synthesised ambience. Once it has
 * loaded, the bed it `replaces` fades out; until then, or if it never
 * loads, the synth plays on.
 */
export interface Recording {
  id: RecordingId;
  level: number;
  replaces?: BedKind;
}

export interface AmbienceProfile {
  beds: Bed[];
  calls: Call[];
  recordings: Recording[];
}

type DayProfile = Omit<AmbienceProfile, 'recordings'>;

/** The daytime recording per stage type, if one fits. */
const DAY_RECORDING: Readonly<Partial<Record<StageTypeId, Recording>>> = {
  forest: { id: 'forest', level: 0.8 },
  pinewood: { id: 'forest', level: 0.6 },
  autumnal: { id: 'forest', level: 0.5 },
  alpine: { id: 'alpine', level: 0.8 },
  arctic: { id: 'arctic', level: 0.8, replaces: 'gusts' },
  coastal: { id: 'coastal', level: 0.9, replaces: 'surf' },
  desert: { id: 'desert', level: 0.8, replaces: 'gusts' },
  moorland: { id: 'moorland', level: 0.5 },
  lakeland: { id: 'lakeland', level: 0.8, replaces: 'lapping' },
  urban: { id: 'urban', level: 0.8, replaces: 'cityHum' },
  circuit: { id: 'crowd', level: 0.5 },
};

const DAY: Readonly<Record<StageTypeId, DayProfile>> = {
  forest: {
    beds: [
      { kind: 'leaves', level: 0.35 },
      { kind: 'wind', level: 0.15 },
    ],
    calls: [],
  },
  pinewood: {
    beds: [
      { kind: 'wind', level: 0.3 },
      { kind: 'leaves', level: 0.2 },
    ],
    calls: [],
  },
  autumnal: {
    beds: [
      { kind: 'leaves', level: 0.45 },
      { kind: 'gusts', level: 0.25 },
    ],
    calls: [],
  },
  alpine: {
    beds: [{ kind: 'gusts', level: 0.4 }],
    calls: [],
  },
  arctic: {
    beds: [
      { kind: 'gusts', level: 0.5 },
      { kind: 'wind', level: 0.25 },
    ],
    calls: [],
  },
  coastal: {
    beds: [
      { kind: 'surf', level: 0.55 },
      { kind: 'wind', level: 0.2 },
    ],
    calls: [],
  },
  desert: {
    beds: [{ kind: 'gusts', level: 0.45 }],
    calls: [],
  },
  savanna: {
    beds: [
      { kind: 'insects', level: 0.35 },
      { kind: 'wind', level: 0.15 },
    ],
    calls: [],
  },
  moorland: {
    beds: [{ kind: 'gusts', level: 0.45 }],
    calls: [],
  },
  lakeland: {
    beds: [
      { kind: 'lapping', level: 0.4 },
      { kind: 'leaves', level: 0.2 },
    ],
    calls: [],
  },
  urban: {
    beds: [{ kind: 'cityHum', level: 0.45 }],
    calls: [{ kind: 'tramBell', perMinute: 2, level: 0.35 }],
  },
  circuit: {
    beds: [
      { kind: 'hum', level: 0.3 },
      { kind: 'wind', level: 0.2 },
    ],
    calls: [],
  },
};

/**
 * The ambience for a stage: its type's beds, calls and recording, with the
 * night recording (crickets and owls) at dusk or night where it fits, and
 * rain with thunder on a wet stage.
 */
export function ambienceFor(
  stageType: StageTypeId,
  weather: Weather,
  dusk: boolean,
): AmbienceProfile {
  const base = DAY[stageType];
  const dark = dusk || weather === 'night';
  const beds = base.beds.map((b) => ({ ...b }));
  const calls = base.calls.map((c) => ({ ...c }));
  const recordings: Recording[] = [];
  const day = DAY_RECORDING[stageType];
  // Birdsong and cowbells are day sounds: after dark only the wind and water recordings stay.
  if (day && (!dark || day.replaces)) recordings.push(day);
  if (dark) {
    const cold = stageType === 'arctic' || stageType === 'alpine';
    if (stageType === 'savanna') recordings.push({ id: 'savanna-night', level: 0.8 });
    else if (!cold && stageType !== 'urban' && stageType !== 'desert')
      recordings.push({ id: 'night', level: 0.6 });
  }
  if (weather === 'rain') {
    beds.push({ kind: 'rain', level: 0.6 });
    // Crickets and the savanna's night chorus keep their heads down in the rain.
    for (let i = recordings.length - 1; i >= 0; i--)
      if (recordings[i]!.id === 'night' || recordings[i]!.id === 'savanna-night')
        recordings.splice(i, 1);
    recordings.push({ id: 'rain', level: 0.8, replaces: 'rain' });
    calls.push({ kind: 'thunder', perMinute: dark ? 1.2 : 0.5, level: 0.5 });
  }
  if (weather === 'snow')
    for (const b of beds) if (b.kind === 'gusts' || b.kind === 'wind') b.level *= 0.7;
  return { beds, calls, recordings };
}

/** Seconds until the next call, exponentially distributed round `perMinute`, from a uniform 0..1 draw. */
export function nextCallDelay(perMinute: number, u: number): number {
  if (perMinute <= 0) return Number.POSITIVE_INFINITY;
  const mean = 60 / perMinute;
  return Math.max(0.3, -Math.log(1 - Math.min(0.999999, Math.max(0, u))) * mean);
}
