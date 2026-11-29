import { MUSIC_TRACKS, MusicRotation } from '@/game/audio/MusicRotation';
import type { AudioEngine } from './AudioEngine';

/** Fade when the level changes, seconds (time constant). */
const FADE = 0.4;
/** Once faded to silence, the track pauses after this long, ms. */
const PAUSE_AFTER_MS = 1500;

/**
 * The music: the game's tracks streamed through one `<audio>` element into
 * the music bus, in shuffled rotation (`MusicRotation`), one after the
 * other. It starts the first time the level rises above zero, pauses (and
 * keeps its place) a moment after the level falls to zero or the tab is
 * hidden, and dips under the start lights and the finish.
 */
export class MusicPlayer {
  private readonly gain: GainNode;
  private readonly duck: GainNode;
  private readonly rotation = new MusicRotation(MUSIC_TRACKS.length);
  private element: HTMLAudioElement | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private level = 0;
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly audio: AudioEngine) {
    const ctx = audio.ctx;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.duck = ctx.createGain();
    this.gain.connect(this.duck).connect(audio.buses.music);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** The music's level, 0..1 (already the slider's gain); 0 pauses it. */
  setLevel(level: number): void {
    this.level = level;
    this.gain.gain.setTargetAtTime(level, this.audio.ctx.currentTime, FADE);
    if (level > 0.0001) this.resume();
    else this.pauseSoon();
  }

  /** Dip the music for `seconds` (the start lights, the finish fanfare). */
  duckFor(seconds: number): void {
    const t = this.audio.ctx.currentTime;
    this.duck.gain.cancelScheduledValues(t);
    this.duck.gain.setTargetAtTime(0.3, t, 0.05);
    this.duck.gain.setTargetAtTime(1, t + seconds, 0.4);
  }

  private ensureElement(): HTMLAudioElement {
    if (this.element) return this.element;
    const el = new Audio();
    el.preload = 'auto';
    el.addEventListener('ended', this.playNext);
    this.source = this.audio.ctx.createMediaElementSource(el);
    this.source.connect(this.gain);
    this.element = el;
    return el;
  }

  private readonly playNext = (): void => {
    const el = this.ensureElement();
    const i = this.rotation.next();
    if (i < 0) return;
    el.src = MUSIC_TRACKS[i]!;
    if (this.level > 0.0001 && !document.hidden) void el.play().catch(() => undefined);
  };

  private resume(): void {
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (document.hidden) return;
    const el = this.ensureElement();
    if (!el.src) this.playNext();
    else if (el.paused) void el.play().catch(() => undefined);
  }

  private pauseSoon(): void {
    if (!this.element || this.element.paused || this.pauseTimer) return;
    this.pauseTimer = setTimeout(() => {
      this.pauseTimer = null;
      if (this.level <= 0.0001) this.element?.pause();
    }, PAUSE_AFTER_MS);
  }

  private readonly onVisibility = (): void => {
    if (document.hidden) this.element?.pause();
    else if (this.level > 0.0001) this.resume();
  };

  dispose(): void {
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    if (this.element) {
      this.element.removeEventListener('ended', this.playNext);
      this.element.pause();
      this.element.removeAttribute('src');
      this.element.load();
    }
    this.source?.disconnect();
    this.gain.disconnect();
    this.duck.disconnect();
  }
}
