import { knownImprovement, knownRoute } from '../../improvementTable';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import FeatureCleared from '../FeatureCleared';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { featureEntry } from '../../../world/terrainTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { growths } from '../../Growth';
import { improvementChanged } from '../../lib/change';

/**
 * A tile has one improvement and one road, so a new one takes the place of the last, and of the woods it had to clear.
 */
export const getRules = (game: Game): Built[] => [
  new Built(
    'civ4-improvements:tile-improvement/built/register',
    new Criterion((tile: Tile, improvement: TileImprovement): boolean =>
      game.tileImprovements
        .getByTile(tile)
        .every(({ constructor }) => constructor !== improvement.constructor)
    ),
    new Effect((tile: Tile, improvement: TileImprovement): void => {
      const replaces = [knownImprovement, knownRoute].find(
          (known) => known(improvement) !== null
        ),
        gone =
          replaces === undefined
            ? []
            : game.tileImprovements
                .getByTile(tile)
                .filter((other) => replaces(other) !== null),
        cleared =
          knownImprovement(improvement)?.build?.featureStructs?.map(
            ({ featureType }) => featureType
          ) ?? [];

      game.tileImprovements.unregister(...gone);
      gone.forEach((each) => game.extension(growths).forget(each));
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => featureEntry(feature)?.key)
        .filter(
          (key): key is string => key !== undefined && cleared.includes(key)
        )
        .forEach((key) =>
          game.rules.process(FeatureCleared, tile, key, holderOf(tile))
        );
      game.tileImprovements.register(improvement);

      [...gone, improvement].forEach((changed) =>
        improvementChanged(game, tile, changed)
      );
      game.engine.emit('tile-improvement:built', tile, improvement);
    })
  ),
];

export default getRules;
