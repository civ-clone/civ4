import Shaped from '@civ-clone/core-world/Rules/Shaped';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
/** Lays the resources once the land, its hills and its rivers are as they'll be, which `world` sees to first. */
export declare const getRules: (
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => Shaped[];
export default getRules;
