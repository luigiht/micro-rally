import { create } from 'zustand';

interface GamepadState {
  /** The connected controller's name as the browser reports it; null with none. */
  name: string | null;
  /** Whether it can vibrate. */
  rumble: boolean;
}

/** The controller in use, for Settings. Changes only as one connects or leaves. */
export const useGamepadStore = create<GamepadState>()(() => ({ name: null, rumble: false }));
