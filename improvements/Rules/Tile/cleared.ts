import Effect from '@civ-clone/core-rule/Effect';
import FeatureCleared from '../FeatureCleared';
import { Game } from '@civ-clone/core-game';
import { knownImprovement } from '../../improvementTable';
import { featureEntry } from '../../../world/terrainTable';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import { forgetYields } from '../../../world/lib/forgetYields';

/** What's cleared is gone. */
export const getRules = (game: Game): FeatureCleared[] => [
  new FeatureCleared(
    'civ4-improvements:tile/feature-cleared',
    new Effect((tile, feature): void => {
      game.terrainFeatures.unregister(
        ...game.terrainFeatures
          .getByTerrain(tile.terrain())
          .filter((growing) => featureEntry(growing)?.key === feature)
      );
      // What's made of woods goes with them.
      game.tileImprovements
        .getByTile(tile)
        .filter(
          (improvement) => knownImprovement(improvement)?.entry.requiresFeature
        )
        .forEach((improvement) => {
          game.rules.process(Removed, tile, improvement);
        });
      forgetYields(game, tile);
    })
  ),
];

export default getRules;
