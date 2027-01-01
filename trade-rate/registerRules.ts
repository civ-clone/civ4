import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Player/action';
import added from './Rules/Player/added';
import maxRate from './Rules/Player/max-rate';
import { registerAvailableTradeRates } from './registerAvailableTradeRates';
import split from './Rules/City/split';
import { getRules as turnStart } from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  registerAvailableTradeRates(game.availableTradeRates);

  game.rules.register(
    ...action(game),
    ...added(game),
    ...maxRate(game),
    ...split(game),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
