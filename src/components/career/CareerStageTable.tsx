'use client';

import type { StageRow } from '@/game/career/Championship';
import { formatTime } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { useGameStore } from '@/state/gameStore';
import { entrantInfo } from './entrants';
import { NationBadge } from './NationBadge';

/** A stage's classification: position, driver and car, time, gap to the winner and points. */
export function CareerStageTable({ rows }: { rows: readonly StageRow[] }) {
  const m = useMessages();
  const driverName = useGameStore((s) => s.driverName);
  const carId = useGameStore((s) => s.carId);
  return (
    <table className="mt-2 w-full border-collapse text-sm" data-testid="career-stage-table">
      <thead>
        <tr className="text-left font-pixel text-[10px] text-ink/70">
          <th scope="col" className="py-1 pr-2">
            {m.career.pos}
          </th>
          <th scope="col" className="py-1 pr-2">
            {m.career.driver}
          </th>
          <th scope="col" className="py-1 pr-2 text-right">
            {m.career.time}
          </th>
          <th scope="col" className="py-1 pr-2 text-right">
            {m.career.gap}
          </th>
          <th scope="col" className="py-1 text-right">
            {m.career.points}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const e = entrantInfo(r.id, driverName, carId);
          return (
            <tr key={r.id} className={e.player ? 'bg-ink/10 font-semibold' : undefined}>
              <td className="py-1 pr-2 align-top tabular-nums">{r.position}</td>
              <th scope="row" className="py-1 pr-2 text-left align-top font-[inherit]">
                <span className="block">
                  <NationBadge nation={e.nation} />
                  {e.name}
                  {e.player && <span className="ml-1 text-xs">({m.career.you})</span>}
                </span>
                <span className="block text-xs font-normal text-ink/70">
                  {m.cars[e.carId].name}
                  {r.mishap &&
                    ` · ${r.mishap === 'puncture' ? m.career.mishapPuncture : m.career.mishapSpin}`}
                </span>
              </th>
              <td className="py-1 pr-2 text-right align-top tabular-nums">{formatTime(r.time)}</td>
              <td className="py-1 pr-2 text-right align-top tabular-nums">
                {r.gap > 0 ? `+${formatTime(r.gap)}` : '—'}
              </td>
              <td className="py-1 text-right align-top tabular-nums">{r.points}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
