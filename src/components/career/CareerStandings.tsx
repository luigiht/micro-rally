'use client';

import type { StandingRow } from '@/game/career/Championship';
import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { useGameStore } from '@/state/gameStore';
import { entrantInfo } from './entrants';
import { NationBadge } from './NationBadge';

/** Up, down or level since the stage before, as an arrow with the count; spoken in words. */
function Movement({ movement }: { movement: number | null }) {
  const m = useMessages();
  if (movement === null) return null;
  const [arrow, label] =
    movement > 0
      ? [`▲${movement}`, fill(m.career.upBy, { n: movement })]
      : movement < 0
        ? [`▼${-movement}`, fill(m.career.downBy, { n: -movement })]
        : ['–', m.career.same];
  return (
    <>
      <span aria-hidden="true">{arrow}</span>
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * A region's championship table: position, driver, points and movement since
 * the stage before. The player's row is bold and marked "You", so it never
 * relies on colour alone. Each driver's car has its own column.
 */
export function CareerStandings({ rows }: { rows: readonly StandingRow[] }) {
  const m = useMessages();
  const driverName = useGameStore((s) => s.driverName);
  const carId = useGameStore((s) => s.carId);
  return (
    <table className="mt-2 w-full border-collapse text-sm" data-testid="career-standings">
      <thead>
        <tr className="text-left font-pixel text-[10px] text-ink/70">
          <th scope="col" className="py-1 pr-2">
            {m.career.pos}
          </th>
          <th scope="col" className="py-1 pr-2">
            {m.career.driver}
          </th>
          <th scope="col" className="py-1 pr-2">
            {m.career.car}
          </th>
          <th scope="col" className="py-1 pr-2 text-right">
            {m.career.points}
          </th>
          <th scope="col" className="w-10 py-1 text-right">
            <span className="sr-only">±</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const e = entrantInfo(r.id, driverName, carId);
          return (
            <tr key={r.id} className={e.player ? 'bg-ink/10 font-semibold' : undefined}>
              <td className="py-1 pr-2 tabular-nums">{r.position}</td>
              <th scope="row" className="py-1 pr-2 text-left font-[inherit]">
                <NationBadge nation={e.nation} />
                {e.name}
                {e.player && <span className="ml-1 text-xs">({m.career.you})</span>}
              </th>
              <td className="py-1 pr-2 text-ink/80">{m.cars[e.carId].name}</td>
              <td className="py-1 pr-2 text-right tabular-nums">{r.points}</td>
              <td className="py-1 text-right text-xs tabular-nums">
                <Movement movement={r.movement} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
