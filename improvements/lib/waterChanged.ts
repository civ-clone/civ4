import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import forgetYields from '../../world/lib/forgetYields';
import { watered } from './irrigation';

/** Has what `tile` makes worked out again, and what every tile does that water may reach by it. */
export const waterChanged = (game: Game, tile: Tile): void =>
  forgetYields(game, ...watered(game, tile));

export default waterChanged;
