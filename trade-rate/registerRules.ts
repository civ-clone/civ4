import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Player/action';
import added from './Rules/Player/added';
import maxRate from './Rules/Player/max-rate';
import { registerAvailableTradeRates } from './registerAvailableTradeRates';
import split from './Rules/City/split';

export const register = (game: Game): void => {
  registerAvailableTradeRates(game.availableTradeRates);

  game.rules.register(
    ...action(game),
    ...added(game),
    ...maxRate(game),
    ...split(game)
  );
};

register(defaultGame);

export default register;
