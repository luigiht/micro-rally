'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import logo from '@assets/micro-rally-logo-dark.svg';
import { createGameId, formatGameId, isValidGameId, normalizeGameId } from '@/game/save/GameId';
import { DRIVER_NAME_MAX, sanitizeDriverName, type SaveFile } from '@/game/save/SaveFile';
import { fill } from '@/i18n/format';
import { useMessages } from '@/i18n/useMessages';
import { canAnimateSplash } from '@/lib/gpu';
import { readSessionParam } from '@/lib/multiplayer/SessionClient';
import { readGameParam, writeGameParam } from '@/lib/save/gameUrl';
import { enterCareer } from '@/state/careerActions';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { getSaveManager } from '@/state/saveStore';
import { PixelIcon } from '@/components/hud/PixelIcon';
import { InfoDialog } from './InfoDialog';
import { InstallPrompt } from './InstallPrompt';
import { ModeSelect, QUIET_LINK, type SplashMode } from './ModeSelect';
import { MultiplayerForm } from './MultiplayerForm';
import { SplashFooter } from './SplashFooter';

const SplashScene = dynamic(() => import('./SplashScene').then((m) => m.SplashScene), {
  ssr: false,
});

type Step = 'form' | 'checking' | 'not-found';

interface Prefill {
  /** Compact (dash-less) Game ID to show; empty for a new player. */
  id: string;
  name: string;
  /** A local save exists for `id`, so the button reads Continue. */
  returning: boolean;
}

/** From `?game=` or the last game on this device; otherwise an empty form. Client-only. */
function readPrefill(): Prefill {
  const manager = getSaveManager();
  const known = readGameParam(window.location.search) ?? manager.local.lastGameId;
  if (!known) return { id: '', name: '', returning: false };
  const local = manager.local.loadSync(known);
  return { id: known, name: local?.driverName ?? '', returning: local !== null };
}

function subscribeNoop(): () => void {
  return () => {};
}

type Backdrop = 'pending' | 'live' | 'still';

/**
 * The live drive where the GPU can carry it; a still backdrop where WebGL is
 * missing or software-rendered, where every frame would cost hundreds of
 * milliseconds of main thread. Probed once on the client (the server and the
 * hydration pass see `pending`), so the scene's chunk is only fetched when it
 * will run.
 */
let probedBackdrop: Backdrop | null = null;

function backdropSnapshot(): Backdrop {
  probedBackdrop ??= canAnimateSplash() ? 'live' : 'still';
  return probedBackdrop;
}

function useBackdrop(): Backdrop {
  return useSyncExternalStore(subscribeNoop, backdropSnapshot, () => 'pending');
}

/** False during SSR and hydration, true once the client owns the tree. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

/** The name and Game ID form; `career` opens the Career's hub once the game is loaded. */
function SplashForm({ career = false }: { career?: boolean }) {
  const m = useMessages();
  const [initial] = useState(readPrefill);
  const [name, setName] = useState(initial.name);
  const [id, setId] = useState(initial.id);
  const [returning, setReturning] = useState(initial.returning);
  const [step, setStep] = useState<Step>('form');
  const [helpOpen, setHelpOpen] = useState(false);

  const typedName = sanitizeDriverName(name);
  const continuing = id !== '';
  const canSubmit = step !== 'checking' && (continuing ? isValidGameId(id) : typedName !== '');

  const begin = (save: SaveFile | null, gameId: string) => {
    const store = useGameStore.getState();
    if (save) store.loadGame(save, typedName || undefined);
    else store.startGame(gameId, typedName);
    // The game's sound settings come with it; a save from before they were kept leaves the device's.
    if (save?.audio) useSettingsStore.setState({ audio: save.audio });
    getSaveManager().local.lastGameId = gameId;
    writeGameParam(gameId);
    if (career) enterCareer();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (!continuing) {
      begin(null, createGameId());
      return;
    }
    setStep('checking');
    const save = await getSaveManager().load(id);
    if (save) begin(save, id);
    else setStep('not-found');
  };

  const onIdChange = (value: string) => {
    setId(normalizeGameId(value));
    setReturning(false);
    setStep('form');
  };

  let submitLabel = returning ? m.splash.continue : m.splash.play;
  if (step === 'checking') submitLabel = m.splash.checking;
  const incomplete = continuing && !isValidGameId(id);

  return (
    <form className="mt-6 space-y-5" onSubmit={submit} noValidate>
      <div>
        <label htmlFor="driver-name" className="block font-pixel text-xs">
          {m.splash.nameLabel}
        </label>
        <input
          id="driver-name"
          className="pixel-input mt-2 w-full"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setStep('form');
          }}
          maxLength={DRIVER_NAME_MAX}
          placeholder={m.splash.namePlaceholder}
          autoComplete="nickname"
          autoFocus
        />
      </div>

      <div>
        <label htmlFor="game-id" className="block font-pixel text-xs">
          {m.splash.idLabel}
        </label>
        <div className="mt-2 flex gap-3">
          <input
            id="game-id"
            className="pixel-input min-w-0 flex-1"
            value={formatGameId(id)}
            onChange={(e) => onIdChange(e.target.value)}
            placeholder={m.splash.idPlaceholder}
            maxLength={9}
            aria-invalid={incomplete || step === 'not-found' || undefined}
            aria-describedby="game-id-hint"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
          />
          <button
            type="button"
            aria-label={m.splash.idHelp}
            aria-haspopup="dialog"
            aria-expanded={helpOpen}
            onClick={() => setHelpOpen(true)}
            className="pixel-input-btn"
          >
            <PixelIcon name="help" />
          </button>
        </div>
        {/* Always described for assistive tech; sighted users open the ? dialog. */}
        <p id="game-id-hint" className="sr-only">
          {m.splash.idHint}
        </p>
        {helpOpen && (
          <InfoDialog
            id="game-id-help"
            title={m.splash.idLabel}
            closeLabel={m.game.close}
            onClose={() => setHelpOpen(false)}
          >
            {m.splash.idHint}
          </InfoDialog>
        )}
        {step === 'not-found' && (
          <p role="alert" className="pixel-box-dark mt-4 p-3 text-sm">
            {fill(m.splash.notFound, { id: formatGameId(id) })}
          </p>
        )}
      </div>

      <button type="submit" className="pixel-btn w-full" disabled={!canSubmit}>
        {submitLabel}
      </button>
    </form>
  );
}

/**
 * A link to a game (`?game=`) opens the Free play form and a link to a
 * session (`?session=`) the multiplayer one, so bookmarks and shared links
 * skip the mode choice. Client-only.
 */
function initialMode(): SplashMode | null {
  const search = window.location.search;
  if (readGameParam(search)) return 'solo';
  if (readSessionParam(search)) return 'multi';
  return null;
}

/** The mode choice, then that mode's form, with a way back to the choice. */
function SplashBody() {
  const m = useMessages();
  const [mode, setMode] = useState<SplashMode | null>(initialMode);
  if (!mode) return <ModeSelect onPick={setMode} />;
  return (
    <>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <p className="font-pixel text-xs">
          {{ solo: m.splash.freePlay, career: m.splash.career, multi: m.splash.multiplayer }[mode]}
        </p>
        <button type="button" className={QUIET_LINK} onClick={() => setMode(null)}>
          {m.splash.changeMode}
        </button>
      </div>
      {mode === 'multi' ? <MultiplayerForm /> : <SplashForm career={mode === 'career'} />}
    </>
  );
}

interface SplashFrameProps {
  children: ReactNode;
  /** Under the card, e.g. the install prompt. */
  after?: ReactNode;
  /** Card width; the session lobby needs room for its scoreboard. */
  width?: string;
}

/** The splash backdrop (attract-mode drive or still), the logo card and the footer. */
export function SplashFrame({ children, after, width = 'max-w-md' }: SplashFrameProps) {
  const m = useMessages();
  const backdrop = useBackdrop();
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink">
      {/* Sky and ground painted from the first frame: under the drive while it loads, the whole backdrop where it cannot run. */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,#cfe3e8_0%,#cfe3e8_55%,#8fbf6a_55%,#7ea85c_100%)]"
        data-testid="splash-backdrop"
        data-mode={backdrop}
        aria-hidden="true"
      />
      {backdrop === 'live' && <SplashScene />}
      {/* Darken the drive so the card reads; the scene stays visible around it. */}
      <div className="absolute inset-0 bg-ink/45" aria-hidden="true" />
      {/* The footer scrolls under the card rather than floating over it, so a tall card never runs beneath it. */}
      <div className="absolute inset-0 flex flex-col overflow-y-auto">
        <div className="flex flex-1 flex-col items-center justify-center px-4 pt-4 pb-6">
          <section
            aria-labelledby="splash-title"
            className={`pixel-box w-full ${width} p-6 md:p-8`}
          >
            <h1 id="splash-title">
              <Image
                src={logo}
                alt={m.meta.title}
                priority
                fetchPriority="high"
                className="mx-auto block h-auto w-60 md:w-72"
              />
            </h1>
            {children}
          </section>
          {after}
        </div>
        <SplashFooter />
      </div>
    </div>
  );
}

/** Start screen over the attract-mode drive: pick a mode, then Free play's or the Career's name and optional Game ID, or a multiplayer session. */
export function SplashScreen() {
  const hydrated = useHydrated();
  return (
    <SplashFrame after={hydrated && <InstallPrompt />}>{hydrated && <SplashBody />}</SplashFrame>
  );
}
