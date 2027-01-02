import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Those `player` could gather anything against: whoever they've met who's still about. */
export declare const rivalsOf: (player: Player, game: Game) => Player[];
/** What `player` has gathered against `on` and not yet spent. */
export declare const pointsAgainst: (
  player: Player,
  on: Player,
  game: Pick<Game, 'extension'>
) => number;
/** All that `player` has ever made. */
export declare const pointsEver: (
  player: Player,
  game: Pick<Game, 'extension'>
) => number;
/** Whether `player` is watching for `other`'s spies. */
export declare const isWatchingFor: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'turn'>
) => boolean;
/**
 * `total` shared out by `weights`, and what doesn't divide one at a time among those with the most, the first of them
 *  first. Alike for all where nobody has any.
 */
export declare const shareOut: (total: number, weights: number[]) => number[];
/** The most that one rival weighs beside the rest. */
export declare const MOST_WEIGHT = 99;
/** How much of what `player` makes is gathered against `on`, beside what each of the others weighs. */
export declare const weightOf: (
  player: Player,
  on: Player,
  game: Pick<Game, 'extension'>
) => number;
export declare const weigh: (
  player: Player,
  on: Player,
  weight: number,
  game: Pick<Game, 'extension'>
) => void;
/** `player` gathers `points` against `on`. */
export declare const gather: (
  player: Player,
  on: Player,
  points: number,
  game: Pick<Game, 'extension'>
) => void;
/** What `player`'s cities made this turn is gathered against those they've met. With nobody to gather it against, it's lost. */
export declare const gatherAll: (player: Player, game: Game) => void;
