import { Game, defaultGame } from '@civ-clone/core-game';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import CityName from '@civ-clone/core-civilization/CityName';
import { cityNames } from './lib/cityNames';
import { getRules as turnStart } from './Rules/Turn/start';

export const register = (game: Game): void => {
  game.cityNames.register(
    ...cityNames.map((name) => new CityName(name, Barbarian))
  );
  game.rules.register(...turnStart(game));
};

register(defaultGame);

export default register;
