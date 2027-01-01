import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import forgetYields from '../../world/lib/forgetYields';
import { watered } from './irrigation';

/** Has what each of `tiles` makes worked out again, and what every tile does that water may reach by them. */
export const waterChanged = (game: Game, ...tiles: Tile[]): void =>
  forgetYields(game, ...watered(game, ...tiles));

export default waterChanged;
