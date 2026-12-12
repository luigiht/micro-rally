'use client';

import { useEffect } from 'react';
import type { SaveFile } from '@/game/save/SaveFile';
import { snapshotSave, useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { getSaveManager } from '@/state/saveStore';

const DEBOUNCE_MS = 2500;
const INTERVAL_MS = 60_000;

/**
 * Persists progress, and the sound settings with it so they follow the Game
 * ID: right away on mount, a moment after either changes, every minute
 * (which also retries a failed upload), when the tab is hidden and on
 * unmount. Reads the stores imperatively; nothing here re-renders.
 */
export function useAutosave(): void {
  useEffect(() => {
    const manager = getSaveManager();
    const snapshot = () =>
      snapshotSave(useGameStore.getState(), Date.now(), useSettingsStore.getState().audio);
    let last: SaveFile | null = snapshot();
    let dirty = last !== null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const flush = (keepalive = false) => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (!last || (!dirty && !manager.hasPendingUpload)) return;
      dirty = false;
      void manager.save({ ...last, updatedAt: Date.now() }, { keepalive });
    };
    const schedule = () => {
      timer ??= setTimeout(() => flush(), DEBOUNCE_MS);
    };

    const unsubscribe = useGameStore.subscribe((s, prev) => {
      if (!s.gameId) return;
      const same =
        s.gameId === prev.gameId &&
        s.driverName === prev.driverName &&
        s.gameSeed === prev.gameSeed &&
        s.money === prev.money &&
        s.stageIndex === prev.stageIndex &&
        s.records === prev.records &&
        s.carId === prev.carId &&
        s.upgrades === prev.upgrades &&
        s.mode === prev.mode &&
        s.career === prev.career;
      if (same) return;
      last = snapshot();
      dirty = true;
      schedule();
    });
    const unsubscribeSettings = useSettingsStore.subscribe((s, prev) => {
      if (s.audio === prev.audio || !useGameStore.getState().gameId) return;
      last = snapshot();
      dirty = true;
      schedule();
    });
    const interval = setInterval(() => flush(), INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush(true);
    };
    const onPageHide = () => flush(true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    flush();

    return () => {
      unsubscribe();
      unsubscribeSettings();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      flush();
    };
  }, []);
}
