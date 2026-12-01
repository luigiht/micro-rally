import { createControlInput } from '@/game/vehicle/ControlInput';

/**
 * Control input written by the gamepad poller (`GamepadDevice`) once a frame
 * and read by the DrivingSession each physics step, like `TOUCH_INPUT`.
 * All zero while no controller is connected.
 */
export const GAMEPAD_INPUT = createControlInput();

/**
 * One-shot requests from controller buttons, consumed (and cleared) by the
 * DrivingSession on its next frame: Back (reset), Y (camera), D-pad up (HUD).
 */
export const GAMEPAD_ACTIONS = { reset: false, camera: false, hud: false };

/** How many driving sessions are attached: with none, the pad drives the menus. */
export const GAMEPAD_CONTEXT = { sessions: 0 };
