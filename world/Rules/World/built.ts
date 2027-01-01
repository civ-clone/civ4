import {
  addLakes,
  fillLakes,
  shapeFeatures,
  shapeLand,
  shapeWater,
} from '../../lib/shapeWorld';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
import layRivers from '../../lib/layRivers';

/**
 * Once a generator has made the land: what lies over the ground is told from it, its rivers run, and the rest follows
 *  from those. All before start tiles are chosen, which read what a tile makes.
 */
export const getRules = (
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): Shaped[] => [
  new Shaped(
    'civ4-world:world/shaped/terrain',
    new High(),
    new Effect((world: World): void => {
      fillLakes(world);
      shapeWater(world);
      shapeLand(world, terrainFeatureRegistry, randomNumberGenerator);
      layRivers(world, terrainFeatureRegistry, randomNumberGenerator);
      addLakes(world, terrainFeatureRegistry, randomNumberGenerator);
      shapeFeatures(world, terrainFeatureRegistry, randomNumberGenerator);
    })
  ),
];

export default getRules;
