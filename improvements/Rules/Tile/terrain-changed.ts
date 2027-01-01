import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import Tile from '@civ-clone/core-world/Tile';
import { waterChanged } from '../../lib/waterChanged';

/** A tile given other ground makes something else, and may be a lake or no longer one, which the farms about it drink from. */
export const getRules = (game: Game): TerrainChanged[] => [
  new TerrainChanged(
    'civ4-improvements:tile/terrain-changed/yields',
    new Effect((tile: Tile): void => waterChanged(game, tile))
  ),
];

export default getRules;
