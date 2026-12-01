'use client';

import { usePrefersReducedMotion } from '@/components/game/usePrefersReducedMotion';
import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { useGamepadStore } from '@/state/gamepadStore';
import { useSettingsStore } from '@/state/settingsStore';

/**
 * Settings › Controller: which gamepad is connected (or how to connect
 * one) and the Vibration switch, which greys out when the pad can't
 * vibrate or the device asks for reduced motion.
 */
export function ControllerSettings() {
  const m = useMessages();
  const name = useGamepadStore((s) => s.name);
  const canRumble = useGamepadStore((s) => s.rumble);
  const vibration = useSettingsStore((s) => s.vibration);
  const reducedMotion = usePrefersReducedMotion();
  const blocked = reducedMotion
    ? m.settings.vibrationReduced
    : name !== null && !canRumble
      ? m.settings.vibrationUnsupported
      : null;

  return (
    <section aria-labelledby="settings-controller" className="mt-6">
      <h3 id="settings-controller" className="font-pixel text-xs">
        {m.settings.controller}
      </h3>
      <p role="status" className="mt-3 text-sm break-words" data-testid="controller-status">
        {name === null ? m.settings.controllerNone : fill(m.settings.controllerConnected, { name })}
      </p>
      <label className={`mt-3 flex items-center gap-3 text-sm ${blocked ? 'text-ink/40' : ''}`}>
        <input
          type="checkbox"
          role="switch"
          className="pixel-switch"
          checked={vibration && !blocked}
          disabled={blocked !== null}
          onChange={(e) => useSettingsStore.getState().setVibration(e.target.checked)}
          data-testid="controller-vibration"
        />
        <span>
          {m.settings.vibration}{' '}
          <span className="text-xs text-ink/70">({m.settings.vibrationHint})</span>
        </span>
      </label>
      {blocked && <p className="mt-2 text-xs text-ink/70">{blocked}</p>}
    </section>
  );
}
