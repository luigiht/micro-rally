import { getAudio, type AudioEngine } from './AudioEngine';
import { MusicPlayer } from './MusicPlayer';
import { CueSounds } from './CueSounds';

/** Where the player is, for the music: the menus, or a stage being driven. */
export type AudioScene = 'menu' | 'stage';

export interface AudioHub {
  engine: AudioEngine;
  cues: CueSounds;
  music: MusicPlayer;
}

let hub: AudioHub | null = null;
let scene: AudioScene = 'menu';
const listeners = new Set<() => void>();

/**
 * Start the game's audio: called from the first key, click or touch, which
 * browsers require before an `AudioContext` may play. Later calls return the
 * same hub; null where Web Audio is missing.
 */
export function startAudio(): AudioHub | null {
  if (hub) return hub;
  const engine = getAudio();
  if (!engine) return null;
  void engine.ctx.resume().catch(() => undefined);
  hub = { engine, cues: new CueSounds(engine), music: new MusicPlayer(engine) };
  void hub.cues.load();
  exposeDebug(hub);
  for (const l of listeners) l();
  return hub;
}

/** The hub once audio has started; null before the first gesture. Cheap enough to call every frame. */
export function getHub(): AudioHub | null {
  return hub;
}

export function audioScene(): AudioScene {
  return scene;
}

/** A stage's drive sets `stage` while mounted, so the music follows. */
export function setAudioScene(next: AudioScene): void {
  if (next === scene) return;
  scene = next;
  for (const l of listeners) l();
}

/** Called when audio starts or the scene changes. */
export function subscribeAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What `window.__microRallyAudio()` reports: for e2e tests and checking the mix by ear's absence. */
export interface AudioDebug {
  state: AudioContextState;
  scene: AudioScene;
  master: number;
  buses: Record<string, number>;
  drive: Record<string, number>;
  /** RMS of the master output over the last analyser window, 0..1. */
  level: number;
}

declare global {
  interface Window {
    __microRallyAudio?: () => AudioDebug;
  }
}

function exposeDebug(h: AudioHub): void {
  let analyser: AnalyserNode | null = null;
  let buf: Float32Array<ArrayBuffer> | null = null;
  window.__microRallyAudio = () => {
    const e = h.engine;
    if (!analyser) {
      analyser = e.ctx.createAnalyser();
      analyser.fftSize = 2048;
      buf = new Float32Array(analyser.fftSize);
      e.master.connect(analyser);
    }
    analyser.getFloatTimeDomainData(buf!);
    let sum = 0;
    for (const v of buf!) sum += v * v;
    const gains = (r: Record<string, GainNode>) =>
      Object.fromEntries(Object.entries(r).map(([k, g]) => [k, g.gain.value]));
    return {
      state: e.ctx.state,
      scene,
      master: e.master.gain.value,
      buses: gains(e.buses),
      drive: gains(e.drive),
      level: Math.sqrt(sum / buf!.length),
    };
  };
}
