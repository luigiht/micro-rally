import { isCatalogCar, type CatalogCarId } from '../economy/cars';
import { sanitizeUpgrades } from '../economy/upgrades';
import { CAREER_REGIONS, isCareerIndex } from './CareerRegions';
import type { CareerProgress, CareerResult, Wallet } from './CareerProgress';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function finite(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function parseWallet(v: unknown): Wallet | null {
  if (!isRecord(v) || !finite(v.money) || !Array.isArray(v.ownedCars)) return null;
  const owned = v.ownedCars.filter(
    (c): c is CatalogCarId => typeof c === 'string' && isCatalogCar(c),
  );
  if (!owned.includes('hatchback')) owned.unshift('hatchback');
  const carId =
    typeof v.carId === 'string' && isCatalogCar(v.carId) && owned.includes(v.carId)
      ? v.carId
      : 'hatchback';
  return {
    money: Math.max(0, Math.round(v.money)),
    carId,
    ownedCars: [...new Set(owned)],
    upgrades: sanitizeUpgrades(isRecord(v.upgrades) ? v.upgrades : {}),
  };
}

function parseResults(v: unknown): Record<number, CareerResult> | null {
  if (!isRecord(v)) return null;
  const out: Record<number, CareerResult> = {};
  for (const [key, r] of Object.entries(v)) {
    const index = Number(key);
    if (!isCareerIndex(index) || !isRecord(r)) return null;
    if (!finite(r.best) || r.best <= 0) return null;
    if (!Array.isArray(r.splits) || !r.splits.every(finite)) return null;
    const attempts = finite(r.attempts) ? Math.max(1, Math.floor(r.attempts)) : 1;
    out[index] = { best: r.best, splits: [...(r.splits as number[])], attempts };
  }
  return out;
}

/**
 * The save's Career section, validated; null when it is malformed (the save
 * as a whole is then refused, as with any other bad field).
 */
export function parseCareer(v: unknown): CareerProgress | null {
  if (!isRecord(v)) return null;
  const wallet = parseWallet(v.wallet);
  const results = parseResults(v.results ?? {});
  if (!wallet || !results || !finite(v.unlocked)) return null;
  const last = CAREER_REGIONS.length - 1;
  const trophies = Array.isArray(v.trophies)
    ? [
        ...new Set(
          v.trophies.filter((t): t is number => Number.isInteger(t) && t >= 0 && t <= last),
        ),
      ]
    : [];
  return {
    wallet,
    results,
    unlocked: Math.max(0, Math.min(last, Math.floor(v.unlocked))),
    trophies,
    lastStage:
      finite(v.lastStage) && isCareerIndex(Math.floor(v.lastStage)) ? Math.floor(v.lastStage) : 0,
  };
}
