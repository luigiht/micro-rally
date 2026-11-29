'use client';

import { useEffect } from 'react';
import { channelGain, musicGain, type AudioSettings } from '@/game/audio/AudioSettings';
import { audioScene, getHub, startAudio, subscribeAudio, type AudioHub } from '@/audio/AudioHub';
import { useGameStore } from '@/state/gameStore';
import { persistSettings, useSettingsStore } from '@/state/settingsStore';
import { useStageHudStore } from '@/state/stageHudStore';
import { useUiStore } from '@/state/uiStore';

/** While a panel pauses the drive, the car falls silent and the ambience drops to this. */
const PAUSED_AMBIENCE = 0.4;
/**
 * The ambient slider's full travel stays this far under the car, so the
 * engine, tyres and brakes lead the mix at any setting (the default slider
 * puts the ambience about 8 dB under the car).
 */
const AMBIENCE_TRIM = 0.6;

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/** Where the music is heard: on a stage being driven, or in the menus (panels, results, the splash). */
function musicContext(): 'menu' | 'stage' {
  const ui = useUiStore.getState();
  if (audioScene() !== 'stage' || ui.panel !== null) return 'menu';
  if (useStageHudStore.getState().phase === 'finished' && !ui.replay) return 'menu';
  return 'stage';
}

/** Push the settings, the pause and the music context into the hub's buses. */
function apply(hub: AudioHub, a: AudioSettings): void {
  const e = hub.engine;
  e.set(e.master.gain, channelGain(a, 'master'));
  // Driving volume: the engine and the car's effects; ambient: the stage round it and its crowds.
  const driving = channelGain(a, 'driving');
  e.set(e.buses.engine.gain, driving);
  e.set(e.buses.effects.gain, driving);
  e.set(e.buses.ambience.gain, channelGain(a, 'ambient') * AMBIENCE_TRIM);
  const paused = useUiStore.getState().panel !== null;
  e.set(e.drive.engine.gain, paused ? 0 : 1, 0.08);
  e.set(e.drive.effects.gain, paused ? 0 : 1, 0.08);
  e.set(e.drive.ambience.gain, paused ? PAUSED_AMBIENCE : 1, 0.3);
  hub.music.setLevel(musicGain(a, musicContext()));
}

/**
 * The game's sound outside the car: loads and saves Settings, starts audio
 * on the first gesture, keeps the buses at the player's levels, pauses the
 * drive's sound under a panel, picks the menu or stage music, plays the
 * interface's clicks, panel and purchase sounds, and mutes with M.
 */
export function useAudioDirector(): void {
  useEffect(() => {
    const stopPersist = persistSettings(window.localStorage);
    const sync = () => {
      const hub = getHub();
      if (hub) apply(hub, useSettingsStore.getState().audio);
    };
    const start = () => {
      if (getHub()) return;
      startAudio();
      sync();
    };
    const onClick = (e: MouseEvent) => {
      const el =
        e.target instanceof Element
          ? e.target.closest('button, a, [role="button"], summary')
          : null;
      if (el) getHub()?.cues.play('click', { volume: 0.5 });
    };
    const onChange = (e: Event) => {
      if (e.target instanceof HTMLSelectElement) getHub()?.cues.play('click', { volume: 0.5 });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyM' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target))
        return;
      e.preventDefault();
      useSettingsStore.getState().toggleMute();
    };
    for (const ev of ['pointerdown', 'keydown', 'touchend'] as const)
      window.addEventListener(ev, start, { capture: true });
    window.addEventListener('click', onClick, true);
    window.addEventListener('change', onChange, true);
    window.addEventListener('keydown', onKey);

    const unsubs = [
      subscribeAudio(sync),
      useSettingsStore.subscribe((s, prev) => {
        if (s.audio === prev.audio) return;
        sync();
        if (s.audio.on.master && !prev.audio.on.master) getHub()?.cues.play('mute');
      }),
      useUiStore.subscribe((s, prev) => {
        if (s.panel === prev.panel && s.replay === prev.replay) return;
        sync();
        if (s.panel !== prev.panel)
          getHub()?.cues.play(s.panel ? 'open' : 'close', { volume: 0.6 });
      }),
      useStageHudStore.subscribe((s, prev) => {
        if (s.phase !== prev.phase) sync();
        // A new best time gets a fanfare of its own, after the finish's.
        const hub = getHub();
        if (hub && s.result !== prev.result && s.result?.newRecord)
          hub.cues.play('record', { when: hub.engine.ctx.currentTime + 0.9 });
      }),
      // A purchase in the garage: a new car or upgrade.
      useGameStore.subscribe((s, prev) => {
        if (useUiStore.getState().panel !== 'garage') return;
        if (s.money < prev.money && (s.carId !== prev.carId || s.upgrades !== prev.upgrades))
          getHub()?.cues.play('purchase');
      }),
    ];
    return () => {
      for (const ev of ['pointerdown', 'keydown', 'touchend'] as const)
        window.removeEventListener(ev, start, { capture: true });
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('change', onChange, true);
      window.removeEventListener('keydown', onKey);
      for (const u of unsubs) u();
      stopPersist();
    };
  }, []);
}
