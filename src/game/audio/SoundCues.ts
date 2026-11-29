/** The CC0 one-shot recordings in `public/audio/sfx/` (see CREDITS.md). */
export type SfxId =
  | 'click'
  | 'till'
  | 'airhorn'
  | 'shift'
  | 'blowoff'
  | 'handbrake'
  | 'hit'
  | 'crash'
  | 'splash'
  | 'thud'
  | 'thunder';

export const SFX_IDS: readonly SfxId[] = [
  'click',
  'till',
  'airhorn',
  'shift',
  'blowoff',
  'handbrake',
  'hit',
  'crash',
  'splash',
  'thud',
  'thunder',
];

export function sfxUrl(id: SfxId): string {
  return `/audio/sfx/${id}.m4a`;
}

/** The interface's, the stage's and the car's one-shot sounds. */
export type Cue =
  | 'click'
  | 'open'
  | 'close'
  | 'mute'
  | 'countdown'
  | 'go'
  | 'checkpoint'
  | 'finish'
  | 'record'
  | 'purchase'
  | 'shift'
  | 'blowOff'
  | 'handbrake';

/** A clean sine tone, the kind a rally timing clock makes. */
export interface Beep {
  hz: number;
  seconds: number;
  /** Repeats `gap` seconds apart. */
  repeats?: number;
  gap?: number;
  level: number;
}

export type CueSound =
  { sample: SfxId; level: number; rate?: number; repeats?: number; gap?: number } | { beep: Beep };

/**
 * What each cue plays: a recording, or a clean beep. The start lights beep
 * like a stage's timing clock (short tones, a long one on go), a split beeps
 * twice; the finish is an air horn (twice for a new best).
 */
export const CUES: Readonly<Record<Cue, CueSound>> = {
  click: { sample: 'click', level: 0.6 },
  open: { sample: 'click', level: 0.45, rate: 0.8 },
  close: { sample: 'click', level: 0.45, rate: 1.2 },
  mute: { sample: 'click', level: 0.5 },
  countdown: { beep: { hz: 1000, seconds: 0.16, level: 0.45 } },
  go: { beep: { hz: 1000, seconds: 0.7, level: 0.5 } },
  checkpoint: {
    beep: { hz: 1400, seconds: 0.07, repeats: 2, gap: 0.11, level: 0.35 },
  },
  finish: { sample: 'airhorn', level: 0.7 },
  record: { sample: 'airhorn', level: 0.7, rate: 1.06, repeats: 2, gap: 0.55 },
  purchase: { sample: 'till', level: 0.7 },
  shift: { sample: 'shift', level: 0.7 },
  blowOff: { sample: 'blowoff', level: 0.45 },
  handbrake: { sample: 'handbrake', level: 0.6 },
};
