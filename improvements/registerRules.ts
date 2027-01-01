import { Game, defaultGame } from '@civ-clone/core-game';
import availableRequirements from './Requirements';
import built from './Rules/TileImprovement/built';
import complete from './Rules/Research/complete';
import deriveAvailableRules from './Rules/TileImprovement/available';
import removed from './Rules/TileImprovement/removed';
import tileYield from './Rules/Tile/yield';

export const register = (game: Game): void => {
  // Where each can go, from the entries in `Requirements`.
  game.requirements.add(deriveAvailableRules(game), ...availableRequirements);

  game.rules.register(
    ...built(game),
    ...complete(game),
    ...removed(game),
    ...tileYield(game)
  );
};

register(defaultGame);

export default register;
