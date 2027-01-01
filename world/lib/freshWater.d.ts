import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** Whether `tile` is water in a body no larger than a lake's. Counted only as far as it takes to tell. */
export declare const isLake: (tile: Tile) => boolean;
/** Whether `tile` is land with fresh water: a river along it, or a lake or an oasis on it or beside it. */
export declare const hasFreshWater: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
export default hasFreshWater;
