'use client';

import { useState } from 'react';
import { formatGameId } from '@/game/save/GameId';
import { fill, formatTime } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { writeGameParam } from '@/lib/save/gameUrl';
import { useAutopilotStore } from '@/state/autopilotStore';
import { backToHub, driveCareerStage } from '@/state/careerActions';
import { useGameStore } from '@/state/gameStore';
import { useSaveStore } from '@/state/saveStore';
import { useStageHudStore } from '@/state/stageHudStore';
import { useUiStore } from '@/state/uiStore';
import { HudDialog } from './HudDialog';
import { PixelIcon } from './PixelIcon';
import { StageList } from './StageList';

const COPIED_MS = 1500;

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-ink/70">{k}</dt>
          <dd className="text-right font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Back to the start screen. Unmounting the game flushes the autosave with the
 * last snapshot, so nothing is lost; the splash still offers Continue.
 */
export function exitGame() {
  const ui = useUiStore.getState();
  ui.closePanel();
  ui.stopReplay();
  writeGameParam(null);
  useGameStore.getState().leaveGame();
  useAutopilotStore.setState({ running: false });
}

/** The Game panel: this stage, every stage so far, and the driver's name + Game ID. */
export function GamePanel() {
  const m = useMessages();
  const stage = useStageHudStore((s) => s.stage);
  const career = useGameStore((s) => s.mode === 'career');
  const best = useGameStore((s) =>
    stage
      ? s.mode === 'career'
        ? s.career?.results[stage.index]?.best
        : s.records[stage.index]?.best
      : undefined,
  );
  const driverName = useGameStore((s) => s.driverName);
  const gameId = useGameStore((s) => s.gameId);
  const sync = useSaveStore((s) => s.status);
  const [copied, setCopied] = useState(false);
  const formattedId = gameId ? formatGameId(gameId) : '';

  const stageRows: [string, string][] = stage
    ? [
        [m.game.stageName, stage.name],
        [m.game.stageType, m.stageTypes[stage.stageType]],
        [
          m.game.length,
          stage.laps > 0
            ? fill(m.game.laps, { laps: stage.laps, km: (stage.lapLength / 1000).toFixed(1) })
            : fill(m.game.km, { km: (stage.length / 1000).toFixed(1) }),
        ],
        [m.game.par, formatTime(stage.parTime)],
        [m.game.best, best !== undefined ? formatTime(best) : m.game.none],
      ]
    : [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formattedId);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Clipboard unavailable (insecure context); the ID stays selectable on screen.
    }
  };

  // A Career restart is a retry like any other: once the stage has a result, it pays the entry fee.
  const restartStage = () => {
    useUiStore.getState().closePanel();
    if (career && stage) driveCareerStage(stage.index);
    else useGameStore.getState().retry();
  };

  const syncText = {
    idle: m.game.syncIdle,
    saving: m.game.syncSaving,
    online: m.game.syncOnline,
    offline: m.game.syncOffline,
  }[sync];

  return (
    <HudDialog
      id="game-panel"
      title={m.game.title}
      closeLabel={m.game.close}
      onClose={() => useUiStore.getState().closePanel()}
      footer={
        <>
          {career && (
            <button type="button" onClick={backToHub} className="pixel-btn-ghost w-full">
              {m.career.backToHub}
            </button>
          )}
          <button type="button" onClick={exitGame} className="pixel-btn-ghost w-full">
            {m.game.exitGame}
          </button>
        </>
      }
    >
      {stage && (
        <>
          <h3 className="mt-5 font-pixel text-xs">{m.game.stageSection}</h3>
          <Rows rows={stageRows} />
          <button
            type="button"
            onClick={restartStage}
            className="pixel-btn-ghost mt-3 inline-flex w-full items-center justify-center gap-2"
          >
            <PixelIcon name="restart" />
            {m.game.restartStage}
          </button>
        </>
      )}

      {!career && <StageList />}

      <h3 className="mt-5 font-pixel text-xs">{m.game.driverSection}</h3>
      <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
        <div className="contents">
          <dt className="text-ink/70">{m.game.driver}</dt>
          <dd className="text-right font-semibold" data-testid="driver-name">
            {driverName}
          </dd>
        </div>
        <div className="contents">
          <dt className="text-ink/70">{m.game.gameId}</dt>
          <dd className="text-right">
            <code className="font-pixel text-xs select-all" data-testid="game-id">
              {formattedId}
            </code>
          </dd>
        </div>
      </dl>
      <button type="button" className="pixel-btn-ghost mt-3 w-full" onClick={copy}>
        {copied ? m.game.copied : m.game.copy}
      </button>
      <p role="status" className="mt-3 text-xs text-ink/70">
        {syncText}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {/* Open in a new tab so the stage in progress is still there afterwards. */}
        <a
          href="/feedback"
          target="_blank"
          rel="noopener"
          className="pixel-btn-ghost block w-full text-center"
        >
          {m.game.feedback}
        </a>
        <a
          href="/about"
          target="_blank"
          rel="noopener"
          className="pixel-btn-ghost block w-full text-center"
        >
          {m.game.about}
        </a>
      </div>
    </HudDialog>
  );
}
