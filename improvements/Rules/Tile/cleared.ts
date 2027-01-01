import Effect from '@civ-clone/core-rule/Effect';
import FeatureCleared from '../FeatureCleared';
import { Game } from '@civ-clone/core-game';
import { featureEntry } from '../../../world/terrainTable';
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
      forgetYields(game, tile);
    })
  ),
];

export default getRules;
