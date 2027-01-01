import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** How far `tile` is from the equator, of 90. */
export declare const latitudeOf: (tile: Tile, world: World) => number;
/**
 * Lays `world`'s resources as the game does: in the order it gives, as many of each as it says for the players and for
 *  the tiles that suit it, and not beside another. Some are all on one continent, or as few as will hold them, so that
 *  who has them is worth a trade or a war; the widest continent with the fewest such resources is taken first. Some are
 *  in clumps.
 */
export declare const placeResources: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
export default placeResources;
