'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CAREER_REGIONS,
  careerBrief,
  careerIndex,
  careerPlace,
  careerSlot,
  isFinale,
  STAGES_PER_REGION,
} from '@/game/career/CareerRegions';
import { PLAYER_ID, regionFinish, stageTable, standings } from '@/game/career/Championship';
import { stageOpen } from '@/game/career/CareerProgress';
import { fill, formatMoney, formatTime } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { careerFeeFor, driveCareerStage } from '@/state/careerActions';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { GaragePanel } from '@/components/hud/GaragePanel';
import { PixelIcon } from '@/components/hud/PixelIcon';
import { stageIcon } from '@/components/hud/StageList';
import { SettingsPanel } from '@/components/hud/SettingsPanel';
import { exitGame } from '@/components/hud/GameMenu';
import { SplashFrame } from '@/components/splash/SplashScreen';
import { CareerStandings } from './CareerStandings';

/** The region picker: each region's stage-type icon, name and state (locked, finished, champion). */
function RegionList({ selected, onPick }: { selected: number; onPick: (region: number) => void }) {
  const m = useMessages();
  const career = useGameStore((s) => s.career)!;
  return (
    <ul
      className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-5"
      data-testid="career-regions"
    >
      {CAREER_REGIONS.map((type, region) => {
        const locked = region > career.unlocked;
        const won = career.trophies.includes(region);
        const place = locked ? null : regionFinish(region, career.results);
        let state = '';
        if (locked) state = m.career.regionLocked;
        else if (won) state = m.career.regionTrophy;
        else if (place !== null) state = fill(m.career.regionFinal, { n: place });
        return (
          <li key={type}>
            <button
              type="button"
              disabled={locked}
              aria-pressed={region === selected}
              aria-describedby={state ? `region-${region}-state` : undefined}
              onClick={() => onPick(region)}
              className={`${region === selected ? 'pixel-btn' : 'pixel-btn-ghost'} flex w-full items-center gap-2 !px-2 text-left text-[10px] disabled:opacity-40`}
            >
              <PixelIcon
                name={stageIcon(careerBrief(careerIndex(region, 0)))}
                className="size-4 shrink-0"
              />
              <span className="truncate">{m.stageTypes[type]}</span>
              {won && <PixelIcon name="trophy" className="ml-auto size-4 shrink-0" />}
            </button>
            {state && (
              <span id={`region-${region}-state`} className="sr-only">
                {state}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** One region's ten stages: each with its tags and the player's best and place, picked to drive. */
function StageList({
  region,
  selected,
  onPick,
}: {
  region: number;
  selected: number;
  onPick: (index: number) => void;
}) {
  const m = useMessages();
  const career = useGameStore((s) => s.career)!;
  const rows = useMemo(
    () =>
      Array.from({ length: STAGES_PER_REGION }, (_, stage) => {
        const index = careerIndex(region, stage);
        const brief = careerBrief(index);
        const slot = careerSlot(index);
        const best = career.results[index]?.best;
        const pos =
          best === undefined
            ? null
            : stageTable(index, best).find((r) => r.id === PLAYER_ID)!.position;
        const tags = [
          isFinale(index) ? m.career.finale : m.stageTypes[brief.stageType],
          ...(slot.town ? [m.career.village] : []),
          ...(stage === 5 ? [m.career.longStage] : []),
          `${(brief.length / 1000).toFixed(1)} km`,
        ];
        return { index, stage, brief, best, pos, tags, open: stageOpen(career, index) };
      }),
    [region, career, m],
  );
  return (
    <ol
      className="mt-2 grid gap-x-4 gap-y-1 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5"
      data-testid="career-stages"
    >
      {rows.map((r) => (
        <li key={r.index}>
          <button
            type="button"
            disabled={!r.open}
            aria-pressed={r.index === selected}
            onClick={() => onPick(r.index)}
            className={`w-full border-2 px-3 py-1.5 text-left text-sm disabled:opacity-40 ${r.index === selected ? 'border-ink bg-ink/10' : 'border-transparent hover:border-ink/40'} focus-visible:border-rally`}
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-pixel text-[10px]">
                {fill(m.career.stageN, { n: r.stage + 1 })} · {r.brief.name}
              </span>
              <span className="text-xs tabular-nums">
                {r.best !== undefined && r.pos !== null
                  ? fill(m.career.best, { time: formatTime(r.best), pos: r.pos })
                  : r.open
                    ? m.career.notDriven
                    : ''}
              </span>
            </span>
            <span className="block text-xs text-ink/70">{r.tags.join(' · ')}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/**
 * The Career's home between stages: the regions, the picked region's stages
 * and championship, the Career's money, its Garage, and Drive.
 */
export function CareerHub() {
  const m = useMessages();
  const locale = useSettingsStore((s) => s.locale);
  const career = useGameStore((s) => s.career);
  const money = useGameStore((s) => s.money);
  const panel = useUiStore((s) => s.panel);
  const [region, setRegion] = useState(() => careerPlace(career?.lastStage ?? 0).region);
  const [selected, setSelected] = useState(() => career?.lastStage ?? 0);

  // Esc closes the Garage or Settings over the hub.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !e.repeat) useUiStore.getState().closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const table = useMemo(() => (career ? standings(region, career.results) : []), [career, region]);
  if (!career) return null;

  const pickRegion = (r: number) => {
    setRegion(r);
    // Open on the first stage still to drive, else the finale.
    let s = 0;
    while (s < STAGES_PER_REGION - 1 && career.results[careerIndex(r, s)]) s++;
    setSelected(careerIndex(r, s));
  };
  const hasRun = career.results[selected] !== undefined;
  const fee = careerFeeFor(selected);
  const driveLabel = !hasRun
    ? m.career.drive
    : fee > 0
      ? fill(m.career.driveAgain, { fee: formatMoney(fee, locale) })
      : m.career.driveFree;
  const counted = table.some((r) => r.points > 0);

  return (
    <>
      <SplashFrame width="max-w-4xl">
        <div className="mt-6" data-testid="career-hub">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-pixel text-sm">{m.career.hubTitle}</h2>
            <p className="inline-flex items-center gap-2 text-sm">
              <PixelIcon name="money" />
              <span className="sr-only">{m.career.money}: </span>
              <span className="font-pixel text-xs" data-testid="career-money">
                {formatMoney(money, locale)}
              </span>
            </p>
          </div>
          <p className="mt-2 text-sm text-ink/70">{m.career.needTop3}</p>
          <p className="mt-1 text-sm text-ink/70">{m.career.bestCounts}</p>

          <h3 className="mt-5 font-pixel text-xs">{m.career.regions}</h3>
          <RegionList selected={region} onPick={pickRegion} />

          <div className="mt-6 space-y-6">
            <section aria-labelledby="career-stages-title">
              <h3 id="career-stages-title" className="font-pixel text-xs">
                {m.stageTypes[CAREER_REGIONS[region]!]} · {m.career.stages}
              </h3>
              <StageList region={region} selected={selected} onPick={setSelected} />
            </section>
            <section aria-labelledby="career-standings-title">
              <h3 id="career-standings-title" className="font-pixel text-xs">
                {m.career.standings}
              </h3>
              {counted ? (
                <CareerStandings rows={table} />
              ) : (
                <p className="mt-2 text-sm text-ink/70">{m.career.standingsEmpty}</p>
              )}
            </section>
          </div>

          <button
            type="button"
            autoFocus
            className="pixel-btn mt-6 w-full"
            disabled={!stageOpen(career, selected)}
            onClick={() => driveCareerStage(selected)}
            data-testid="career-drive"
          >
            {driveLabel}
          </button>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <button
              type="button"
              className="pixel-btn-ghost inline-flex items-center justify-center gap-2 max-sm:!px-1 max-sm:text-[10px]"
              onClick={() => useUiStore.getState().openPanel('garage')}
            >
              <PixelIcon name="garage" className="max-sm:hidden" />
              {m.career.garage}
            </button>
            <button
              type="button"
              className="pixel-btn-ghost inline-flex items-center justify-center gap-2 max-sm:!px-1 max-sm:text-[10px]"
              onClick={() => useUiStore.getState().openPanel('settings')}
            >
              <PixelIcon name="settings" className="max-sm:hidden" />
              {m.toolbar.settings}
            </button>
            <button
              type="button"
              className="pixel-btn-ghost max-sm:!px-1 max-sm:text-[10px]"
              onClick={exitGame}
            >
              {m.career.exitGame}
            </button>
          </div>
        </div>
      </SplashFrame>
      {panel === 'garage' && <GaragePanel />}
      {panel === 'settings' && <SettingsPanel />}
    </>
  );
}
