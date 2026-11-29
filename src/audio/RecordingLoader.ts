import { recordingUrl, type RecordingId } from '@/game/audio/AmbienceProfiles';
import type { AudioEngine } from './AudioEngine';

const cache = new Map<string, Promise<AudioBuffer | null>>();

/**
 * A CC0 recording at `url`, fetched and decoded once per page; null if it
 * can't be had (offline, a blocked request, a decode error), and whatever
 * asked for it falls back to its synthesised sound.
 */
export function loadAudioFile(audio: AudioEngine, url: string): Promise<AudioBuffer | null> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => audio.ctx.decodeAudioData(data))
      .catch(() => {
        cache.delete(url);
        return null;
      });
    cache.set(url, p);
  }
  return p;
}

/** An ambience field recording; only the ones a stage names are ever fetched. */
export function loadRecording(audio: AudioEngine, id: RecordingId): Promise<AudioBuffer | null> {
  return loadAudioFile(audio, recordingUrl(id));
}
