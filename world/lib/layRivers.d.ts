import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
type Direction = 'n' | 'e' | 's' | 'w';
/** One step along an edge: the corner it comes to, and a tile with the edge, by its direction across it. */
interface Step {
  to: Tile;
  tile: Tile;
  edge: Direction;
}
/**
 * Lays `world`'s rivers, as the game says how many: an edge for so many tiles of land, each river rising no nearer than
 *  so far from the sea and from another river. They rise by a Peak where they can, by a Hill otherwise, and anywhere
 *  after that. One runs ever nearer the sea, or as near, until it's there or meets another. Returns each river's steps.
 */
export declare const layRivers: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => Step[][];
/** Has a river run along `tile`'s `edge`: on both sides of it. */
export declare const runAlong: (
  tile: Tile,
  edge: Direction,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => void;
export default layRivers;
