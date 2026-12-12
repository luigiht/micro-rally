import {
  CAREER_SEED,
  careerPlace,
  isCareerIndex,
  STAGES_PER_REGION,
} from '@/game/career/CareerRegions';
import { feeCharged, newCareer, retryFee, stageOpen } from '@/game/career/CareerProgress';
import { activeWallet, useGameStore } from './gameStore';
import { useUiStore } from './uiStore';

/**
 * Open the Career's hub: free play's seed, stage and wallet go aside and the
 * Career's take their place (a first visit starts it with the hatchback and
 * no money). A no-op while already in the Career.
 */
export function enterCareer(): void {
  const s = useGameStore.getState();
  if (!s.gameId || s.mode === 'career') return;
  const career = s.career ?? newCareer();
  useGameStore.setState({
    mode: 'career',
    freeStash: { gameSeed: s.gameSeed, stageIndex: s.stageIndex, ...activeWallet(s) },
    career,
    gameSeed: CAREER_SEED,
    stageIndex: career.lastStage,
    stageTypes: null,
    ...career.wallet,
    careerView: 'hub',
  });
}

/** Back to free play: the Career's wallet is put away and free play's returns as it was. */
export function leaveCareer(): void {
  const s = useGameStore.getState();
  if (s.mode !== 'career' || !s.freeStash || !s.career) return;
  const { gameSeed, stageIndex, ...wallet } = s.freeStash;
  closeOverlays();
  useGameStore.setState({
    mode: 'free',
    career: { ...s.career, wallet: activeWallet(s) },
    freeStash: null,
    gameSeed,
    stageIndex,
    ...wallet,
    careerView: 'hub',
    attempt: s.attempt + 1,
  });
}

function closeOverlays(): void {
  const ui = useUiStore.getState();
  ui.closePanel();
  ui.stopReplay();
}

/** What driving Career stage `index` costs now: nothing the first time, the entry fee after. */
export function careerFeeFor(index: number): number {
  const s = useGameStore.getState();
  if (!s.career) return 0;
  return feeCharged(retryFee(index, s.career.results[index] !== undefined), s.money);
}

/**
 * Drive Career stage `index` (again: a retry, from the hub or the result
 * panel, pays the entry fee). False when the stage isn't open yet.
 */
export function driveCareerStage(index: number): boolean {
  const s = useGameStore.getState();
  if (s.mode !== 'career' || !s.career || !stageOpen(s.career, index)) return false;
  const fee = careerFeeFor(index);
  closeOverlays();
  useGameStore.setState({
    money: s.money - fee,
    stageIndex: index,
    attempt: s.attempt + 1,
    careerView: 'drive',
    career: { ...s.career, lastStage: index },
  });
  return true;
}

/** The stage after `index` in its region, when there is one and it is open; else null. */
export function nextCareerStage(index: number): number | null {
  const { career } = useGameStore.getState();
  if (!career || careerPlace(index).stage === STAGES_PER_REGION - 1) return null;
  const next = index + 1;
  return isCareerIndex(next) && stageOpen(career, next) ? next : null;
}

/** Leave the stage for the hub, which opens on it. */
export function backToHub(): void {
  if (useGameStore.getState().mode !== 'career') return;
  closeOverlays();
  useGameStore.setState({ careerView: 'hub' });
}
