import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** Has what `tile` makes worked out again now that `improvement` is there or has gone, and what the water of a farm came to. */
export declare const improvementChanged: (
  game: Game,
  tile: Tile,
  improvement: TileImprovement
) => void;
export default improvementChanged;
