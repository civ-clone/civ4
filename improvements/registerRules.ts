import Tile from '@civ-clone/core-world/Tile';
import { getRules as city } from './Rules/City/water';
import { getRules as terrainChanged } from './Rules/Tile/terrain-changed';
import { waterChanged } from './lib/waterChanged';
import { Game, defaultGame } from '@civ-clone/core-game';
import availableRequirements from './Requirements';
import Growth from './Growth';
import built from './Rules/TileImprovement/built';
import cleared from './Rules/Tile/cleared';
import turnEnd from './Rules/Turn/end';
import complete from './Rules/Research/complete';
import deriveAvailableRules from './Rules/TileImprovement/available';
import removed from './Rules/TileImprovement/removed';
import pillagedBy from './Rules/Unit/pillaged-by';
import tileYield from './Rules/Tile/yield';

export const register = (game: Game): void => {
  // So that a saved game knows it.
  game.classes.register(Growth);

  // Where each can go, from the entries in `Requirements`.
  game.requirements.add(deriveAvailableRules(game), ...availableRequirements);

  // Who holds a farm says whether it carries water.
  game.engine.on('territory:changed', (tile: Tile): void =>
    waterChanged(game, tile)
  );

  game.rules.register(
    ...built(game),
    ...city(game),
    ...cleared(game),
    ...complete(game),
    ...pillagedBy(game),
    ...removed(game),
    ...terrainChanged(game),
    ...tileYield(game),
    ...turnEnd(game)
  );
};

register(defaultGame);

export default register;
