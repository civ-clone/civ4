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
/** A river, from where it rises. */
export interface Course {
  source: Tile;
  steps: Step[];
}
/**
 * Lays `world`'s rivers. Where they rise is the game's: first by every hill and Peak with no fresh water or sea too near,
 *  then by some of the other land away from the sea, and then, for a continent that hasn't had an edge for so many of
 *  its tiles, nearer than that. Each goes the easiest way to the sea until it's there, or comes to a lake or another
 *  river. Returns each of them.
 */
export declare const layRivers: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => Course[];
/** Has a river run along `tile`'s `edge`: on both sides of it. */
export declare const runAlong: (
  tile: Tile,
  edge: Direction,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => void;
export default layRivers;
