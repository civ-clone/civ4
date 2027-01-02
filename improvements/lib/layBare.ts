import { Game } from '@civ-clone/core-game';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import { featureEntry } from '../../world/terrainTable';
import { forgetYields } from '../../world/lib/forgetYields';
import { knownImprovement } from '../improvementTable';

/** Takes what was made of `tile`, but for its roads, and whatever grew or lay on it. */
export const layBare = (tile: Tile, game: Game): void => {
  game.tileImprovements
    .getByTile(tile)
    .filter((improvement) => knownImprovement(improvement) !== null)
    .forEach((improvement) => game.rules.process(Removed, tile, improvement));
  game.terrainFeatures.unregister(
    ...game.terrainFeatures
      .getByTerrain(tile.terrain())
      .filter((feature) => featureEntry(feature) !== null)
  );
  forgetYields(game, tile);
};

export default layBare;
