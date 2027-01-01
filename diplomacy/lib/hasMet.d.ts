import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` and `other` know of each other. */
export declare const hasMet: (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
) => boolean;
export default hasMet;
