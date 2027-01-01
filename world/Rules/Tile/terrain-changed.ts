import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import Tile from '@civ-clone/core-world/Tile';
import { carryFeatures } from '@civ-clone/base-terrain-feature/lib/replaceFeatures';
import { forgetYields } from '../../lib/forgetYields';

/** A tile given other ground keeps what's over it, its rivers among it, and its yields are worked out again. */
export const getRules = (
  game: Pick<Game, 'players' | 'terrainFeatures'>
): TerrainChanged[] => [
  new TerrainChanged(
    'civ4-world:tile/terrain-changed/features',
    new High(),
    new Effect(carryFeatures(game.terrainFeatures))
  ),
  new TerrainChanged(
    'civ4-world:tile/terrain-changed/yields',
    new Effect((tile: Tile): void => forgetYields(game, tile))
  ),
];

export default getRules;
