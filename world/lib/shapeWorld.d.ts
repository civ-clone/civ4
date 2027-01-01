import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
/** The chance that a hill beside woods is wooded itself. A guess. */
export declare const WOODED_HILLS = 0.4;
/** Fills in the generator's lakes, as it makes far more than the game has: `addLakes` adds those. */
export declare const fillLakes: (world: World) => void;
/** Makes a lake of some of the land away from any other water, as often as the game does. */
export declare const addLakes: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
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
/**
 * What the rivers bring once they're there, and the want of them: Flood Plains and Oases. There's no ice on the sea, as the
 *  game puts none on a world that goes round both ways, as these do: it would close seas off.
 */
export declare const shapeFeatures: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
