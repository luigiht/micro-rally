/** The game's music tracks, in `public/audio/music/` (supplied by the project owner; see CREDITS.md). */
export const MUSIC_TRACKS: readonly string[] = [
  '/audio/music/track-1.m4a',
  '/audio/music/track-2.m4a',
];

/**
 * Plays tracks in shuffled rounds: every track once per round in a random
 * order, and never the same track twice in a row, even across rounds (with
 * more than one track). `rand` returns floats in [0, 1).
 */
export class MusicRotation {
  private bag: number[] = [];
  private last = -1;

  constructor(
    private readonly count: number,
    private readonly rand: () => number = Math.random,
  ) {}

  /** The index of the next track to play. */
  next(): number {
    if (this.count <= 0) return -1;
    if (this.bag.length === 0) this.refill();
    const i = this.bag.pop()!;
    this.last = i;
    return i;
  }

  private refill(): void {
    const bag = Array.from({ length: this.count }, (_, i) => i);
    // Fisher–Yates; `pop` takes from the end, so the end is played first.
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [bag[i], bag[j]] = [bag[j]!, bag[i]!];
    }
    if (bag.length > 1 && bag[bag.length - 1] === this.last) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1]!, bag[0]!];
    }
    this.bag = bag;
  }
}
