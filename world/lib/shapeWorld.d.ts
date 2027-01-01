import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
/** The chance that a hill beside woods is wooded itself, and how much of the sea is ice in the rows at the top and bottom. A guess. */
export declare const WOODED_HILLS = 0.4,
  ICE_ROWS = 0.06,
  ICE = 0.5;
/** Has the sea beside the land Coast, and a lake all Coast: any the generator made Ocean. */
export declare const shapeWater: (world: World) => void;
/**
 * Makes the generator's hills and woods into ground with something over it. The ground is what most of the tiles around
 *  it are, of what the game lets that be on, so a wood in the north stands on Tundra.
 */
export declare const shapeLand: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
/** What the rivers and the cold bring, once the rivers are there: Flood Plains, Oases and ice on the sea. */
export declare const shapeFeatures: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
