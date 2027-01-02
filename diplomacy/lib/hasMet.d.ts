import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` and `other` know of each other. */
export declare const hasMet: (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
) => boolean;
/** How many turns ago they first did, or 0. */
export declare const turnsSinceMet: (
  player: Player,
  other: Player,
  { interactions, turn }: Pick<Game, 'interactions' | 'turn'>
) => number;
export default hasMet;
