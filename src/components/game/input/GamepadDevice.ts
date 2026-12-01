import { PAD, PadEdges, padControls, padInUse } from '@/game/input/GamepadMapping';
import { resetControlInput } from '@/game/vehicle/ControlInput';
import { useGamepadStore } from '@/state/gamepadStore';
import { useStageHudStore } from '@/state/stageHudStore';
import { useUiStore } from '@/state/uiStore';
import { GAMEPAD_ACTIONS, GAMEPAD_CONTEXT, GAMEPAD_INPUT } from './gamepadInput';
import { menuActivate, menuBack, menuNavigate } from './gamepadMenu';

/** Vibration is re-sent this often (ms), each effect a little longer so it never gaps. */
const RUMBLE_EVERY = 50;
const RUMBLE_LENGTH = 120;
/** Levels under this are silence. */
const RUMBLE_MIN = 0.02;

const edges = new PadEdges();
let padIndex = -1;
/** The driver's hands are on the pad (not the keyboard or the screen): only then does it vibrate. */
let padActive = false;
let rumbling = false;
let rumbleSent = 0;

/** The first connected controller with the standard layout, which is all the mapping knows. */
function findPad(win: Window): Gamepad | null {
  // Some embedded browsers have no Gamepad API, and a permissions policy can make it throw.
  let pads: (Gamepad | null)[];
  try {
    pads = win.navigator.getGamepads?.() ?? [];
  } catch {
    return null;
  }
  for (const p of pads) if (p?.connected && p.mapping === 'standard') return p;
  return null;
}

/** With a panel or the result panel up, or no stage running at all, the pad works the menus. */
function inMenu(): boolean {
  if (GAMEPAD_CONTEXT.sessions === 0) return true;
  const ui = useUiStore.getState();
  if (ui.panel !== null) return true;
  const hud = useStageHudStore.getState();
  return hud.stage !== null && hud.phase === 'finished' && !ui.replay;
}

function poll(win: Window, dt: number): boolean {
  const pad = findPad(win);
  if (!pad) {
    if (padIndex !== -1) {
      padIndex = -1;
      padActive = false;
      rumbling = false;
      edges.reset();
      resetControlInput(GAMEPAD_INPUT);
      useGamepadStore.setState({ name: null, rumble: false });
    }
    return false;
  }
  if (pad.index !== padIndex) {
    padIndex = pad.index;
    edges.reset();
    // "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)": the name is enough.
    const name = pad.id.replace(/\s*\(.*\)\s*$/, '') || pad.id;
    useGamepadStore.setState({ name, rumble: Boolean(pad.vibrationActuator) });
  }
  if (padInUse(pad)) padActive = true;
  padControls(pad, GAMEPAD_INPUT);
  const f = edges.update(pad, dt);
  const doc = win.document;
  if (f.down[PAD.start]) menuBack(doc);
  if (inMenu()) {
    if (f.nav) menuNavigate(doc, f.nav);
    if (f.down[PAD.a]) menuActivate(doc);
    if (f.down[PAD.b]) menuBack(doc);
  } else {
    if (f.down[PAD.back]) GAMEPAD_ACTIONS.reset = true;
    if (f.down[PAD.up]) GAMEPAD_ACTIONS.hud = true;
    if (f.down[PAD.rb]) GAMEPAD_INPUT.shiftUp = true;
    if (f.down[PAD.lb]) GAMEPAD_INPUT.shiftDown = true;
  }
  // The camera changes in a replay and under a panel too, as C does.
  if (f.down[PAD.y] && GAMEPAD_CONTEXT.sessions > 0) GAMEPAD_ACTIONS.camera = true;
  return true;
}

/**
 * Vibrate the controller in use at these levels (0..1 each) until the next
 * call; zeros stop it. Call every frame while driving. Does nothing when no
 * pad is connected, it can't vibrate, or the driver is on the keyboard or
 * touch controls.
 */
export function setRumble(win: Window, strong: number, weak: number): void {
  const quiet = !padActive || (strong < RUMBLE_MIN && weak < RUMBLE_MIN);
  if (quiet && !rumbling) return;
  const actuator = findPad(win)?.vibrationActuator;
  if (!actuator) {
    rumbling = false;
    return;
  }
  if (quiet) {
    rumbling = false;
    void actuator.reset().catch(() => undefined);
    return;
  }
  const now = win.performance.now();
  if (rumbling && now - rumbleSent < RUMBLE_EVERY) return;
  rumbling = true;
  rumbleSent = now;
  void actuator
    .playEffect('dual-rumble', {
      duration: RUMBLE_LENGTH,
      strongMagnitude: Math.min(1, strong),
      weakMagnitude: Math.min(1, weak),
    })
    .catch(() => undefined);
}

/**
 * Watch for controllers and poll the one in use every frame: its held
 * controls go to `GAMEPAD_INPUT`, its button presses to the driving actions
 * or, in a menu, to focus moves and clicks. The frame loop only runs while
 * a controller is connected. Returns the stop function.
 */
export function startGamepad(win: Window): () => void {
  let frame = 0;
  let last = 0;
  const loop = (t: number) => {
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    frame = poll(win, dt) ? win.requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = 0;
    frame = win.requestAnimationFrame(loop);
  };
  // Real keys and taps hand the car back to the keyboard or the screen (the pad's own Esc is synthetic).
  const other = (e: Event) => {
    if (e.isTrusted) padActive = false;
  };
  win.addEventListener('gamepadconnected', wake);
  win.addEventListener('keydown', other, true);
  win.addEventListener('pointerdown', other, true);
  wake();
  return () => {
    win.removeEventListener('gamepadconnected', wake);
    win.removeEventListener('keydown', other, true);
    win.removeEventListener('pointerdown', other, true);
    if (frame) win.cancelAnimationFrame(frame);
    setRumble(win, 0, 0);
    padIndex = -1;
    padActive = false;
    edges.reset();
    resetControlInput(GAMEPAD_INPUT);
    useGamepadStore.setState({ name: null, rumble: false });
  };
}
