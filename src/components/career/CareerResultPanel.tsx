'use client';

import { useMemo } from 'react';
import { CAREER_REGIONS, careerBrief, careerPlace } from '@/game/career/CareerRegions';
import { stageTable, standings } from '@/game/career/Championship';
import { fill, formatMoney, formatTime } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { backToHub, careerFeeFor, driveCareerStage, nextCareerStage } from '@/state/careerActions';
import { useGameStore, type StageResult } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { penaltyRows } from '@/components/hud/resultRows';
import { CareerStageTable } from './CareerStageTable';
import { CareerStandings } from './CareerStandings';

/**
 * After a Career stage: the run (time, penalties, prize), the stage's
 * classification with this run in it, and the championship counted with the
 * player's best on every stage so far, with movement arrows. Retry pays the
 * entry fee; Next stage goes straight on, Career hub goes back.
 */
export function CareerResultPanel({ result }: { result: StageResult }) {
  const m = useMessages();
  const locale = useSettingsStore((s) => s.locale);
  const career = useGameStore((s) => s.career);
  const index = result.stageIndex;
  const { region, stage } = careerPlace(index);
  const table = useMemo(() => stageTable(index, result.time), [index, result.time]);
  const champ = useMemo(
    () => (career ? standings(region, career.results, stage) : []),
    [career, region, stage],
  );
  const next = nextCareerStage(index);
  const fee = careerFeeFor(index);
  const rows: [string, string][] = [
    [m.stage.time, formatTime(result.time)],
    ...penaltyRows(result, m),
  ];
  if (result.previousBest !== null) rows.push([m.stage.best, formatTime(result.previousBest)]);
  rows.push([m.stage.prize, formatMoney(result.prize + result.airBonus, locale)]);
  if (result.repairCost > 0)
    rows.push([m.stage.repairs, `−${formatMoney(result.repairCost, locale)}`]);
  const regionName = (r: number) => m.stageTypes[CAREER_REGIONS[r]!];

  return (
    <div className="pixel-scrim pointer-events-auto absolute inset-0 z-[9999] grid place-items-center p-4 md:p-6">
      <section
        role="dialog"
        aria-labelledby="result-title"
        className="pixel-box flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col p-5 md:p-6"
        data-testid="career-result"
      >
        <div className="-mx-3 min-h-0 overflow-y-auto px-3">
          <h2 id="result-title" className="font-pixel text-lg leading-snug">
            {fill(m.career.stageN, { n: stage + 1 })} · {careerBrief(index).name}
          </h2>
          {result.newRecord && result.previousBest !== null && (
            <p className="mt-2 font-pixel text-[10px] leading-snug text-rally">
              {m.stage.newRecord}
            </p>
          )}
          {result.trophy != null && (
            <p role="status" className="pixel-box-dark mt-3 p-3 text-sm font-semibold">
              {fill(m.career.trophy, { region: regionName(result.trophy) })}
            </p>
          )}
          {result.unlockedRegion != null && (
            <p role="status" className="pixel-box-dark mt-3 p-3 text-sm font-semibold">
              {fill(m.career.unlocked, { region: regionName(result.unlockedRegion) })}
            </p>
          )}
          <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt>{k}</dt>
                <dd className="text-right font-pixel text-xs leading-6">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 space-y-6">
            <section aria-label={m.career.results}>
              <CareerStageTable rows={table} />
            </section>
            <section aria-labelledby="career-result-standings">
              <h3 id="career-result-standings" className="font-pixel text-xs">
                {m.career.standings}
              </h3>
              <CareerStandings rows={champ} />
            </section>
          </div>
          <p className="mt-3 text-xs text-ink/70">{m.career.bestCounts}</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            className="pixel-btn-ghost"
            onClick={() => driveCareerStage(index)}
            data-testid="career-retry"
          >
            {fee > 0 ? fill(m.career.retry, { fee: formatMoney(fee, locale) }) : m.career.retryFree}
          </button>
          <button
            type="button"
            className="pixel-btn-ghost"
            onClick={() => useUiStore.getState().startReplay()}
          >
            {m.stage.replay}
          </button>
          {next !== null && (
            <button type="button" className="pixel-btn-ghost" onClick={backToHub}>
              {m.career.backToHub}
            </button>
          )}
          {next !== null ? (
            <button
              type="button"
              autoFocus
              className="pixel-btn"
              onClick={() => driveCareerStage(next)}
            >
              {m.career.next}
            </button>
          ) : (
            <button type="button" autoFocus className="pixel-btn" onClick={backToHub}>
              {m.career.backToHub}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
