import type { NavDirection } from '@/game/input/GamepadMapping';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The controls a controller can reach: those of the topmost dialog if one is open, else the page's. */
function focusables(doc: Document): HTMLElement[] {
  const dialogs = doc.querySelectorAll<HTMLElement>('[role="dialog"]');
  const scope: ParentNode = dialogs.length ? dialogs[dialogs.length - 1]! : doc;
  return Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0,
  );
}

/** Left/right on a slider or a dropdown changes its value, as the arrow keys would. */
function adjust(el: Element | null, step: 1 | -1): boolean {
  if (el instanceof HTMLInputElement && el.type === 'range') {
    if (step > 0) el.stepUp();
    else el.stepDown();
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  if (el instanceof HTMLSelectElement) {
    const next = el.selectedIndex + step;
    if (next >= 0 && next < el.options.length) {
      el.selectedIndex = next;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }
  return false;
}

/**
 * Move through a menu with the D-pad or stick: up/down (and left/right, off
 * a slider or dropdown) step the focus through the controls in order,
 * wrapping at the ends. Shows the focus ring, as a navigation key does.
 */
export function menuNavigate(doc: Document, dir: NavDirection): void {
  doc.documentElement.setAttribute('data-focus-ring', '');
  const step = dir === 'down' || dir === 'right' ? 1 : -1;
  if ((dir === 'left' || dir === 'right') && adjust(doc.activeElement, step)) return;
  const items = focusables(doc);
  if (!items.length) return;
  const at = items.indexOf(doc.activeElement as HTMLElement);
  const next =
    at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length;
  items[next]!.focus();
  items[next]!.scrollIntoView({ block: 'nearest' });
}

/** A: press the focused control. */
export function menuActivate(doc: Document): void {
  const el = doc.activeElement;
  if (el instanceof HTMLElement && el !== doc.body) el.click();
}

/** B and Start: what Esc does (close the panel, leave a replay, open the Game panel). */
export function menuBack(doc: Document): void {
  (doc.activeElement ?? doc.body).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
  );
}
