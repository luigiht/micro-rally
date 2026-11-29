import type { Crowd } from '../stage/CrowdSpans';

/** Beyond this many road metres from a crowd it can't be heard over the engine. */
export const CROWD_HEARING = 140;

/**
 * How loud the crowds are from `along` metres down the road, 0..1: full
 * inside a span, fading with the distance to its nearer end, and thicker
 * crowds (more rows) louder. `spans` are in road order.
 */
export function crowdLoudness(spans: readonly Crowd[], along: number): number {
  let best = 0;
  for (const c of spans) {
    const d = along < c.from ? c.from - along : along > c.to ? along - c.to : 0;
    if (d >= CROWD_HEARING) {
      if (c.from > along) break;
      continue;
    }
    const fall = 1 - d / CROWD_HEARING;
    const size = 0.55 + 0.45 * Math.min(1, c.rows / 0.8) * (c.spacing <= 1 ? 1 : 0.8);
    best = Math.max(best, fall * fall * size);
  }
  return best;
}

/** True when `along` is inside a crowd span: a jump or a checkpoint here earns a cheer. */
export function amidCrowd(spans: readonly Crowd[], along: number, margin = 15): boolean {
  for (const c of spans) if (along >= c.from - margin && along <= c.to + margin) return true;
  return false;
}
