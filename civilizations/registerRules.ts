import { Game, defaultGame } from '@civ-clone/core-game';
import { civilizationTable } from './civilizationTable';
import extraYield from './Rules/Tile/extra-yield';
import spawn from './Rules/Player/spawn';
import freeCommerce from './Rules/City/yield';
import { registerCivilizations } from '@civ-clone/base-civilizations/lib/registerCivilizations';

export const register = (game: Game): void => {
  registerCivilizations(
    game,
    civilizationTable.map(({ civilization, leaders }) => [
      civilization,
      leaders.map(({ leader }) => leader),
    ])
  );
  game.rules.register(...extraYield(), ...freeCommerce(), ...spawn(game));
};

register(defaultGame);

export default register;
