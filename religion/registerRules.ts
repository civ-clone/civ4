import { Game, defaultGame } from '@civ-clone/core-game';
import CityPressure from '@civ-clone/core-religion/CityPressure';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import PlayerReligion from './PlayerReligion';
import action from './Rules/Player/action';
import cityYield from './Rules/City/yield';
import complete from './Rules/Research/complete';
import destroyed from './Rules/City/destroyed';
import { religionTable } from './religionTable';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';
import spread from './Rules/Unit/spread';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  const all = religionTable.map(({ religion }) => religion);

  // So that a saved game knows them.
  game.classes.register(...all, CityPressure, FoundedReligion, PlayerReligion);
  game.extension(religions).register(...all);

  game.rules.register(
    ...action(game),
    ...cityYield(game),
    ...complete(game),
    ...destroyed(game),
    ...spread(game),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
