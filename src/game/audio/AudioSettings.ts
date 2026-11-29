/** The sound sliders in Settings, each 0..1, each with an on/off toggle beside it. */
export interface AudioLevels {
  /** Everything at once, interface sounds included. */
  master: number;
  /** The stage around the car: field recordings, wind, weather and crowds. */
  ambient: number;
  /** The car: engine, tyres, brakes, impacts, landings and splashes. */
  driving: number;
  music: number;
}

export type AudioChannel = keyof AudioLevels;
export const AUDIO_CHANNELS: readonly AudioChannel[] = ['master', 'ambient', 'driving', 'music'];

export interface AudioSettings extends AudioLevels {
  /** Each slider's toggle; M flips `on.master`. */
  on: Record<AudioChannel, boolean>;
  /** False: the music stops while a stage is being driven and plays on in the menus. */
  musicWhileDriving: boolean;
}

export const DEFAULT_AUDIO: Readonly<AudioSettings> = {
  master: 0.8,
  ambient: 0.65,
  driving: 0.8,
  music: 0.8,
  on: { master: true, ambient: true, driving: true, music: true },
  musicWhileDriving: true,
};

function level(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
}

/**
 * Settings read back from storage: anything missing, malformed or out of
 * range falls back to the default. The first release's `muted` flag carries
 * over to the general toggle.
 */
export function parseAudioSettings(raw: unknown): AudioSettings {
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const on = typeof r.on === 'object' && r.on !== null ? (r.on as Record<string, unknown>) : {};
  const out: AudioSettings = { ...DEFAULT_AUDIO, on: { ...DEFAULT_AUDIO.on } };
  for (const k of AUDIO_CHANNELS) {
    out[k] = level(r[k], DEFAULT_AUDIO[k]);
    out.on[k] = on[k] !== false;
  }
  if (r.muted === true) out.on.master = false;
  out.musicWhileDriving = r.musicWhileDriving !== false;
  return out;
}

/** A perceptual slider: gain rises with the square of the slider, so its first half isn't all the change. */
export function sliderGain(v: number): number {
  const c = Math.min(1, Math.max(0, v));
  return c * c;
}

/** A channel's gain: its slider through `sliderGain`, or 0 while its toggle is off. */
export function channelGain(a: Readonly<AudioSettings>, channel: AudioChannel): number {
  return a.on[channel] ? sliderGain(a[channel]) : 0;
}

/** The music's gain on the menu or stage loop: off on stages when music while driving is disabled. */
export function musicGain(a: Readonly<AudioSettings>, track: 'menu' | 'stage'): number {
  return track === 'stage' && !a.musicWhileDriving ? 0 : channelGain(a, 'music');
}
