import { PLAYER_ID } from '@/game/career/Championship';
import { rivalById } from '@/game/career/rivals';
import type { CatalogCarId } from '@/game/economy/cars';

export interface EntrantInfo {
  name: string;
  /** ISO code; empty for the player. */
  nation: string;
  carId: CatalogCarId;
  player: boolean;
}

/** Who an entrant id stands for in the tables: the player or a rival from `rivals.ts`. */
export function entrantInfo(id: string, driverName: string, playerCar: CatalogCarId): EntrantInfo {
  if (id === PLAYER_ID) return { name: driverName, nation: '', carId: playerCar, player: true };
  const r = rivalById(id);
  return {
    name: r?.name ?? id,
    nation: r?.nation ?? '',
    carId: r?.carId ?? 'hatchback',
    player: false,
  };
}
