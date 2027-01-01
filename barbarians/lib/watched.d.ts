import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** Every tile that somebody's watching: what their units see, and their own land and all beside it. */
export declare const watchedTiles: (
  game: Pick<Game, 'extension' | 'units'>
) => Set<Tile>;
export default watchedTiles;
