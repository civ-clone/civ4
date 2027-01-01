import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from './enemies';
import { letsThrough } from '@civ-clone/base-deal-term-right-of-passage/letsThrough';

/** Whether `player` and `other` have opened their borders to each other, and so trade, if they aren't at war. */
export const haveOpenBorders = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions'>
): boolean =>
  !areEnemies(player, other, game) &&
  letsThrough(game, player, other) &&
  letsThrough(game, other, player);

export default haveOpenBorders;
