import Effect from '@civ-clone/core-rule/Effect';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
import placeResources from '../../lib/placeResources';

/** Lays the resources once the land, its hills and its rivers are as they'll be, which `world` sees to first. */
export const getRules = (
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): Shaped[] => [
  new Shaped(
    'civ4-resources:world/shaped/resources',
    new Effect((world: World): void =>
      placeResources(world, terrainFeatureRegistry, randomNumberGenerator)
    )
  ),
];

export default getRules;
