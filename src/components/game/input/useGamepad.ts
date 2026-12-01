'use client';

import { useEffect } from 'react';
import { startGamepad } from './GamepadDevice';

/** Controller support for as long as the game is on screen: driving, and working the menus. */
export function useGamepad(): void {
  useEffect(() => startGamepad(window), []);
}
