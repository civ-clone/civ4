import { Game, defaultGame } from '@civ-clone/core-game';
import combat from './Rules/Unit/combat';
import created from './Rules/Unit/created';
import defeated from './Rules/Unit/defeated';
import destroyed from './Rules/Unit/destroyed';
import healing from './Rules/Unit/healing';
import stillness from './Rules/Unit/stillness';
import strength from './Rules/Unit/strength';
import traits from './Rules/Unit/traits';
import unitYield from './Rules/Unit/yield';
import winsOverBarbarians from './Rules/Unit/winsOverBarbarians';

export const register = (game: Game): void =>
  game.rules.register(
    // First, so that no rule below can be asked about a unit before its traits are declared.
    ...traits(),
    ...combat(game),
    ...created(game.units, game.engine),
    ...defeated(game),
    ...destroyed(
      game.units,
      game.unitImprovements,
      game.engine,
      game.transports,
      game.unitLosses
    ),
    ...healing(game),
    ...stillness(game),
    ...strength(game),
    ...unitYield(game),
    ...winsOverBarbarians(game)
  );

register(defaultGame);

export default register;
