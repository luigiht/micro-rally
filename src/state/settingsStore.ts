import { create } from 'zustand';
import {
  DEFAULT_AUDIO,
  parseAudioSettings,
  type AudioChannel,
  type AudioSettings,
} from '@/game/audio/AudioSettings';
import { LOCALES, type Locale } from '@/i18n';
import { DEFAULT_CAMERA, isCameraMode, nextCameraMode, type CameraMode } from '@/lib/cameraMode';

/** Where the settings live on this device. */
export const SETTINGS_KEY = 'micro-rally:settings';

interface SettingsState {
  locale: Locale;
  camera: CameraMode;
  audio: AudioSettings;
  /** Controller vibration on landings, hits and loose surfaces. */
  vibration: boolean;
  setLocale: (locale: Locale) => void;
  setCamera: (camera: CameraMode) => void;
  /** C key: chase → interior → isometric → chase. */
  cycleCamera: () => void;
  setAudioLevel: (channel: AudioChannel, value: number) => void;
  /** A slider's on/off toggle. */
  toggleAudio: (channel: AudioChannel) => void;
  setMusicWhileDriving: (on: boolean) => void;
  /** All sound on or off: the M key, and the general volume's toggle. */
  toggleMute: () => void;
  setVibration: (on: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  locale: 'en',
  camera: DEFAULT_CAMERA,
  audio: DEFAULT_AUDIO,
  vibration: true,
  setLocale: (locale) => set({ locale }),
  setCamera: (camera) => set({ camera }),
  cycleCamera: () => set((s) => ({ camera: nextCameraMode(s.camera) })),
  setAudioLevel: (channel, value) =>
    set((s) => ({ audio: { ...s.audio, [channel]: Math.min(1, Math.max(0, value)) } })),
  toggleAudio: (channel) =>
    set((s) => ({
      audio: { ...s.audio, on: { ...s.audio.on, [channel]: !s.audio.on[channel] } },
    })),
  setMusicWhileDriving: (on) => set((s) => ({ audio: { ...s.audio, musicWhileDriving: on } })),
  toggleMute: () =>
    set((s) => ({ audio: { ...s.audio, on: { ...s.audio.on, master: !s.audio.on.master } } })),
  setVibration: (vibration) => set({ vibration }),
}));

type Persisted = Pick<SettingsState, 'locale' | 'camera' | 'audio' | 'vibration'>;

/** The saved settings from `storage`, falling back field by field; any storage error gives the defaults. */
export function readSettings(storage: Pick<Storage, 'getItem'>): Persisted {
  let raw: Record<string, unknown> = {};
  try {
    const text = storage.getItem(SETTINGS_KEY);
    const parsed: unknown = text ? JSON.parse(text) : null;
    if (typeof parsed === 'object' && parsed !== null) raw = parsed as Record<string, unknown>;
  } catch {
    // Blocked or corrupt storage: defaults.
  }
  return {
    locale: LOCALES.includes(raw.locale as Locale) ? (raw.locale as Locale) : 'en',
    camera: isCameraMode(raw.camera) ? raw.camera : DEFAULT_CAMERA,
    audio: parseAudioSettings(raw.audio),
    vibration: raw.vibration !== false,
  };
}

export function writeSettings(storage: Pick<Storage, 'setItem'>, s: Persisted): void {
  try {
    storage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        locale: s.locale,
        camera: s.camera,
        audio: s.audio,
        vibration: s.vibration,
      }),
    );
  } catch {
    // Private mode or a full disk: the settings last this visit only.
  }
}

let persisting = false;

/**
 * Load the saved settings into the store and save every change after. Run
 * once on the client after hydration (the server renders the defaults).
 */
export function persistSettings(storage: Storage): () => void {
  if (persisting) return () => undefined;
  persisting = true;
  useSettingsStore.setState(readSettings(storage));
  const unsub = useSettingsStore.subscribe((s, prev) => {
    if (
      s.locale !== prev.locale ||
      s.camera !== prev.camera ||
      s.audio !== prev.audio ||
      s.vibration !== prev.vibration
    )
      writeSettings(storage, s);
  });
  return () => {
    unsub();
    persisting = false;
  };
}
