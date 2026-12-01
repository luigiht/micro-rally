import { useEffect, useRef } from 'react';
import type { CarSoundMix } from '@/game/audio/CarSoundMix';
import { RumbleTracker, type RumbleLevels } from '@/game/input/Rumble';
import { useGamepadStore } from '@/state/gamepadStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import type { DrivingSession } from './DrivingSession';
import { setRumble } from './input/GamepadDevice';

/**
 * Controller vibration for the drive, from the mix the car's sound is made
 * of (`RumbleTracker`). Still while the game is paused, in a replay, once
 * the run is over, under reduced motion, with Settings › Vibration off, and
 * while the autopilot drives. Returns the per-frame update, run from
 * DriveRig's `useFrame` after the sound.
 */
export function useGamepadRumble(): (
  s: DrivingSession,
  mix: Readonly<CarSoundMix> | null,
  dt: number,
  reducedMotion: boolean,
) => void {
  const scratch = useRef<{ tracker: RumbleTracker; levels: RumbleLevels } | null>(null);
  useEffect(() => () => setRumble(window, 0, 0), []);

  return (s, mix, dt, reducedMotion) => {
    if (useGamepadStore.getState().name === null) return;
    scratch.current ??= { tracker: new RumbleTracker(), levels: { strong: 0, weak: 0 } };
    const { tracker, levels } = scratch.current;
    const live =
      mix !== null &&
      !reducedMotion &&
      !s.replaying &&
      !s.autopiloted &&
      s.run?.phase !== 'finished' &&
      useSettingsStore.getState().vibration &&
      useUiStore.getState().panel === null;
    if (!live) {
      tracker.reset();
      setRumble(window, 0, 0);
      return;
    }
    tracker.update(mix, dt, levels);
    setRumble(window, levels.strong, levels.weak);
  };
}
