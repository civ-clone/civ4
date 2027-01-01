import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` and `other` are at war: nothing they've agreed stops them fighting, as nothing does barbarians. */
export declare const areEnemies: (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
) => boolean;
export default areEnemies;
