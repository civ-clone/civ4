import { Game, defaultGame } from '@civ-clone/core-game';
import FoundedCorporation from './FoundedCorporation';
import action from './Rules/Unit/action';
import cityYield from './Rules/City/yield';
import created from './Rules/CityImprovement/created';
import destroyed from './Rules/City/destroyed';

export const register = (game: Game): void => {
  // So that a saved game knows it.
  game.classes.register(FoundedCorporation);
  game.rules.register(
    ...action(game),
    ...cityYield(game),
    ...created(game),
    ...destroyed(game)
  );
};

register(defaultGame);

export default register;
