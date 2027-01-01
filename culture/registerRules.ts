import { Game, defaultGame } from '@civ-clone/core-game';
import BuiltBy from './BuiltBy';
import CityTemper from './CityTemper';
import CultureInCity from './CultureInCity';
import CultureOnTile from './CultureOnTile';
import builtBy from './Rules/CityImprovement/built-by';
import changes from './Rules/City/changes';
import cityYield from './Rules/City/yield';
import processYield from './Rules/City/process-yield';
import turnStart from './Rules/Player/turn-start';
import unrest from './Rules/City/unrest';

export const register = (game: Game): void => {
  // So that a saved game knows them.
  game.classes.register(BuiltBy, CityTemper, CultureInCity, CultureOnTile);

  game.rules.register(
    ...builtBy(game),
    ...changes(game),
    ...cityYield(game),
    ...processYield(game),
    ...turnStart(game),
    ...unrest(game)
  );
};

register(defaultGame);

export default register;
