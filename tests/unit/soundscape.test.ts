import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  ambienceFor,
  nextCallDelay,
  RECORDING_IDS,
  recordingUrl,
} from '@/game/audio/AmbienceProfiles';
import {
  channelGain,
  DEFAULT_AUDIO,
  musicGain,
  parseAudioSettings,
  sliderGain,
} from '@/game/audio/AudioSettings';
import { amidCrowd, crowdLoudness, CROWD_HEARING } from '@/game/audio/CrowdCues';
import { MUSIC_TRACKS, MusicRotation } from '@/game/audio/MusicRotation';
import {
  fillSurfaceTexture,
  fillTexture,
  SLIDE_SOUNDS,
  SURFACE_SOUNDS,
} from '@/game/audio/SurfaceSounds';
import { CUES, SFX_IDS, sfxUrl } from '@/game/audio/SoundCues';
import { STAGE_TYPES, type StageTypeId, type Weather } from '@/game/stage/regions';
import type { Crowd } from '@/game/stage/CrowdSpans';
import { SURFACE_LIST } from '@/game/vehicle/surfaces';
import { readSettings, SETTINGS_KEY, writeSettings } from '@/state/settingsStore';

const WEATHERS: readonly Weather[] = ['clear', 'overcast', 'rain', 'night', 'snow'];

describe('SurfaceSounds', () => {
  it('gives every surface a texture that fills, peaks at 1 and repeats exactly', () => {
    for (const surface of SURFACE_LIST) {
      expect(SURFACE_SOUNDS[surface]).toBeDefined();
      const a = fillSurfaceTexture(surface, new Float32Array(8000), 8000);
      const b = fillSurfaceTexture(surface, new Float32Array(8000), 8000);
      expect(Array.from(a)).toEqual(Array.from(b));
      const peak = a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      expect(peak).toBeCloseTo(1, 5);
      expect(a.every(Number.isFinite)).toBe(true);
    }
  });
});

describe('AmbienceProfiles', () => {
  it('has an ambience for every stage type in every weather', () => {
    for (const type of Object.keys(STAGE_TYPES) as StageTypeId[])
      for (const w of WEATHERS)
        for (const dusk of [false, true]) {
          const p = ambienceFor(type, w, dusk);
          expect(p.beds.length + p.calls.length).toBeGreaterThan(0);
        }
  });

  it('adds rain and thunder to a wet stage', () => {
    const p = ambienceFor('forest', 'rain', false);
    expect(p.beds.some((b) => b.kind === 'rain')).toBe(true);
    expect(p.calls.some((c) => c.kind === 'thunder')).toBe(true);
  });

  it('synthesises no birds or animals: only a tram bell in the city and thunder in the rain', () => {
    for (const type of Object.keys(STAGE_TYPES) as StageTypeId[])
      for (const w of WEATHERS)
        for (const c of ambienceFor(type, w, true).calls)
          expect(c.kind === 'thunder' || (c.kind === 'tramBell' && type === 'urban')).toBe(true);
  });

  it('does not change the shared profile it starts from', () => {
    ambienceFor('urban', 'rain', true);
    expect(ambienceFor('urban', 'clear', false).calls.map((c) => c.kind)).toEqual(['tramBell']);
  });

  it('names only recordings that ship, and every one ships', () => {
    const used = new Set<string>(['crowd', 'cheer']);
    for (const type of Object.keys(STAGE_TYPES) as StageTypeId[])
      for (const w of WEATHERS)
        for (const dusk of [false, true])
          for (const r of ambienceFor(type, w, dusk).recordings) used.add(r.id);
    for (const id of RECORDING_IDS) {
      expect(existsSync(join('public', recordingUrl(id)))).toBe(true);
      expect(used.has(id)).toBe(true);
    }
  });

  it('lays the forest recording by day, the night one after dark, and rain over both', () => {
    const day = ambienceFor('forest', 'clear', false);
    expect(day.recordings.map((r) => r.id)).toEqual(['forest']);
    expect(ambienceFor('forest', 'clear', true).recordings.map((r) => r.id)).toEqual(['night']);
    expect(ambienceFor('savanna', 'clear', true).recordings.map((r) => r.id)).toEqual([
      'savanna-night',
    ]);
    const wet = ambienceFor('forest', 'rain', true).recordings.map((r) => r.id);
    expect(wet).toEqual(['rain']);
    // Wind and water recordings stay after dark.
    expect(ambienceFor('coastal', 'clear', true).recordings.map((r) => r.id)).toContain('coastal');
  });

  it('spaces calls round their rate', () => {
    expect(nextCallDelay(0, 0.5)).toBe(Number.POSITIVE_INFINITY);
    const n = 2000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += nextCallDelay(6, (i + 0.5) / n);
    expect(sum / n).toBeGreaterThan(9);
    expect(sum / n).toBeLessThan(11);
  });
});

describe('CrowdCues', () => {
  const spans: Crowd[] = [
    { from: 100, to: 160, rows: 0.8, spacing: 1 },
    { from: 600, to: 640, rows: 0.25, spacing: 2 },
  ];

  it('is loudest inside a crowd and fades with distance', () => {
    const inside = crowdLoudness(spans, 130);
    const near = crowdLoudness(spans, 200);
    const far = crowdLoudness(spans, 160 + CROWD_HEARING + 1);
    expect(inside).toBeGreaterThan(near);
    expect(near).toBeGreaterThan(0);
    expect(far).toBe(0);
  });

  it('makes a thick crowd louder than a thin one', () => {
    expect(crowdLoudness(spans, 130)).toBeGreaterThan(crowdLoudness(spans, 620));
  });

  it('knows when the car is amid a crowd', () => {
    expect(amidCrowd(spans, 150)).toBe(true);
    expect(amidCrowd(spans, 400)).toBe(false);
  });
});

describe('MusicRotation', () => {
  it('plays every track once per round, never the same one twice in a row', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (const count of [2, 3, 5]) {
      const r = new MusicRotation(count, rand);
      let prev = -1;
      for (let round = 0; round < 50; round++) {
        const seen = new Set<number>();
        for (let i = 0; i < count; i++) {
          const n = r.next();
          expect(n).not.toBe(prev);
          seen.add(n);
          prev = n;
        }
        expect(seen.size).toBe(count);
      }
    }
  });

  it('starts on either track: the order is random', () => {
    const firsts = new Set<number>();
    for (const u of [0.1, 0.9]) firsts.add(new MusicRotation(2, () => u).next());
    expect(firsts.size).toBe(2);
  });

  it('repeats a single track, and ships every track', () => {
    const one = new MusicRotation(1);
    expect([one.next(), one.next()]).toEqual([0, 0]);
    for (const url of MUSIC_TRACKS) expect(existsSync(join('public', url))).toBe(true);
  });
});

describe('AudioSettings', () => {
  it('falls back field by field on bad input', () => {
    expect(parseAudioSettings(null)).toEqual(DEFAULT_AUDIO);
    const p = parseAudioSettings({
      master: 2,
      driving: -1,
      music: 'loud',
      on: { music: false },
      musicWhileDriving: false,
    });
    expect(p.master).toBe(1);
    expect(p.driving).toBe(0);
    expect(p.music).toBe(DEFAULT_AUDIO.music);
    expect(p.on).toEqual({ master: true, ambient: true, driving: true, music: false });
    expect(p.musicWhileDriving).toBe(false);
  });

  it('carries the first release’s mute over to the general toggle', () => {
    expect(parseAudioSettings({ muted: true, engine: 0.2 }).on.master).toBe(false);
  });

  it('silences a channel when its toggle is off, and the stage music when it is disabled', () => {
    const a = { ...DEFAULT_AUDIO, music: 1, on: { ...DEFAULT_AUDIO.on } };
    expect(channelGain(a, 'music')).toBe(1);
    expect(musicGain(a, 'stage')).toBe(1);
    a.musicWhileDriving = false;
    expect(musicGain(a, 'stage')).toBe(0);
    expect(musicGain(a, 'menu')).toBe(1);
    a.on.music = false;
    expect(musicGain(a, 'menu')).toBe(0);
  });

  it('maps sliders to gain on a curve', () => {
    expect(sliderGain(0)).toBe(0);
    expect(sliderGain(1)).toBe(1);
    expect(sliderGain(0.5)).toBe(0.25);
  });

  it('round-trips the settings through storage, and survives storage that throws', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    };
    writeSettings(storage, {
      locale: 'it',
      camera: 'iso',
      audio: { ...DEFAULT_AUDIO, music: 0, musicWhileDriving: false },
      vibration: false,
    });
    expect(map.has(SETTINGS_KEY)).toBe(true);
    const back = readSettings(storage);
    expect(back.locale).toBe('it');
    expect(back.camera).toBe('iso');
    expect(back.audio.music).toBe(0);
    expect(back.audio.musicWhileDriving).toBe(false);
    expect(back.vibration).toBe(false);
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(readSettings(broken).audio).toEqual(DEFAULT_AUDIO);
    expect(() => writeSettings(broken, back)).not.toThrow();
  });
});

describe('SoundCues', () => {
  it('ships every one-shot recording, and every recorded cue names one', () => {
    for (const id of SFX_IDS) expect(existsSync(join('public', sfxUrl(id)))).toBe(true);
    for (const c of Object.values(CUES)) {
      if ('sample' in c) expect(SFX_IDS).toContain(c.sample);
      else expect(c.beep.hz).toBeGreaterThan(0);
    }
  });

  it('beeps the start lights like a timing clock: short tones, a long one on go', () => {
    const count = CUES.countdown;
    const go = CUES.go;
    if (!('beep' in count) || !('beep' in go)) throw new Error('beeps expected');
    expect(go.beep.seconds).toBeGreaterThan(count.beep.seconds * 3);
  });
});

describe('slide sounds', () => {
  const texture = (surface: 'mud' | 'snow' | 'sand' | 'gravel') =>
    fillTexture(SLIDE_SOUNDS[surface]!, 7, new Float32Array(48000), 48000);
  /** Zero crossings per second: a rough brightness, low for a squelch, high for a hiss. */
  const crossings = (x: Float32Array) => {
    let n = 0;
    for (let i = 1; i < x.length; i++) if (x[i - 1]! < 0 !== x[i]! < 0) n++;
    return n;
  };

  it('leaves tarmac and the circuit to the screech and a ford to its slosh', () => {
    expect(SLIDE_SOUNDS.tarmac).toBeNull();
    expect(SLIDE_SOUNDS.track).toBeNull();
    expect(SLIDE_SOUNDS.water).toBeNull();
  });

  it('gives mud, snow, sand and gravel each a sound of its own', () => {
    const picks = (['mud', 'snow', 'sand', 'gravel'] as const).map((s) => SLIDE_SOUNDS[s]!);
    for (let a = 0; a < picks.length; a++)
      for (let b = a + 1; b < picks.length; b++) {
        const [x, y] = [picks[a]!, picks[b]!];
        const differs =
          x.noise !== y.noise || Math.abs(x.band - y.band) / Math.min(x.band, y.band) > 0.3;
        expect(differs).toBe(true);
      }
  });

  it('runs from a low squelch in mud through a snow creak to a sand hiss', () => {
    const mud = crossings(texture('mud'));
    const snow = crossings(texture('snow'));
    const sand = crossings(texture('sand'));
    expect(mud).toBeLessThan(snow);
    expect(snow).toBeLessThan(sand);
    const a = texture('gravel');
    expect(a).toEqual(texture('gravel'));
    expect(Math.max(...a.map(Math.abs))).toBeCloseTo(1, 5);
  });
});
