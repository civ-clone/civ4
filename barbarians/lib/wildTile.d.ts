import { Game } from '@civ-clone/core-game';
import { Stretch } from './lands';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** Whether any unit at all is within `range` of `tile`. */
export declare const isNearAnybody: (
  tile: Tile,
  range: number,
  { units }: Pick<Game, 'units'>
) => boolean;
/** Somewhere in `stretch` that nobody's watching and nobody's near, taken by chance, if one turns up. */
export declare const wildTile: (
  world: World,
  stretch: Stretch,
  range: number,
  watched: ReadonlySet<Tile>,
  game: Pick<Game, 'rng' | 'terrainFeatures' | 'units'>,
  suits?: (tile: Tile) => boolean
) => Tile | null;
export default wildTile;
