'use client';

import type { CSSProperties } from 'react';
import { AUDIO_CHANNELS } from '@/game/audio/AudioSettings';
import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { useSettingsStore } from '@/state/settingsStore';

/**
 * Settings › Sound: general, ambient, driving and music volume, each a
 * slider with an on/off toggle beside it; music's row also carries a
 * "While driving" switch (on: it plays on stages too). A slider greys out while its toggle (or the general one)
 * is off.
 */
export function SoundSettings() {
  const m = useMessages();
  const audio = useSettingsStore((s) => s.audio);
  const set = useSettingsStore.getState();

  return (
    <section aria-labelledby="settings-sound" className="mt-6">
      <h3 id="settings-sound" className="font-pixel text-xs">
        {m.settings.sound}
      </h3>
      <div className="mt-3 grid gap-4">
        {AUDIO_CHANNELS.map((ch) => {
          const name = m.settings.levels[ch];
          // General volume off greys out every other channel, toggles included.
          const allowed = ch === 'master' || audio.on.master;
          const live = audio.on[ch] && allowed;
          return (
            <div key={ch}>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  className="pixel-checkbox shrink-0"
                  checked={audio.on[ch]}
                  onChange={() => set.toggleAudio(ch)}
                  disabled={!allowed}
                  aria-label={fill(m.settings.channelOn, { name })}
                  data-testid={`sound-on-${ch}`}
                />
                <label
                  htmlFor={`sound-${ch}`}
                  className={`grow text-sm ${allowed ? '' : 'text-ink/40'}`}
                >
                  {name} <span className="text-xs text-ink/70">({m.settings.levelHints[ch]})</span>
                </label>
                {ch === 'music' && (
                  <label
                    className={`flex shrink-0 items-center gap-2 text-xs ${live ? 'cursor-pointer' : 'text-ink/40'}`}
                  >
                    {m.settings.whileDriving}
                    <input
                      type="checkbox"
                      role="switch"
                      className="pixel-switch"
                      checked={audio.musicWhileDriving}
                      disabled={!live}
                      onChange={(e) => set.setMusicWhileDriving(e.target.checked)}
                      aria-label={m.settings.musicWhileDriving}
                    />
                  </label>
                )}
                <span aria-hidden="true" className="w-8 shrink-0 text-right font-mono text-sm">
                  {Math.round(audio[ch] * 100)}
                </span>
              </div>
              <input
                id={`sound-${ch}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(audio[ch] * 100)}
                disabled={!live}
                onChange={(e) => set.setAudioLevel(ch, Number(e.target.value) / 100)}
                className="pixel-range mt-1 w-full"
                style={{ '--fill': `${Math.round(audio[ch] * 100)}%` } as CSSProperties}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
