import { Game } from '@civ-clone/core-game';
import { River } from '../../TerrainFeatures';
import randomWorld from '../../RandomWorld';
import { surveyLand } from '../../lib/landMasses';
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
import World from '@civ-clone/core-world/World';
import layRivers from '../../lib/layRivers';

/**
 * Once a generator has made the land: what lies over the ground is told from it, its rivers run, and the rest follows
 *  from those. All before start tiles are chosen, which read what a tile makes. A world that was drawn keeps the water it
 *  was given, and has rivers laid only if it has none.
 */
export const getRules = ({
  landMasses,
  rng,
  terrainFeatures,
}: Pick<Game, 'landMasses' | 'rng' | 'terrainFeatures'>): Shaped[] => [
  new Shaped(
    'civ4-world:world/shaped/terrain',
    new High(),
    new Effect((world: World): void => {
      const random = world.generatorId() === randomWorld.id;

      if (random) {
        fillLakes(world);
      }

      shapeWater(world);
      shapeLand(world, terrainFeatures, rng);

      if (
        random ||
        !terrainFeatures.entries().some((feature) => feature instanceof River)
      ) {
        layRivers(world, terrainFeatures, rng);
      }

      if (random) {
        addLakes(world, terrainFeatures, rng);
        surveyLand(world, landMasses);
      }

      shapeFeatures(world, terrainFeatures, rng);
    })
  ),
];

export default getRules;
