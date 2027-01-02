import { Game, defaultGame } from '@civ-clone/core-game';
import { register as registerCouncils } from '@civ-clone/base-council/registerRules';
import { getRules as created } from './Rules/CityImprovement/created';
import { getRules as turnEnd } from './Rules/Turn/end';
import { getRules as turnStart } from './Rules/Player/turn-start';
import { getRules as yields } from './Rules/City/yield';

export const register = (game: Game): void => {
  registerCouncils(game);

  game.rules.register(
    ...created(game),
    ...turnEnd(game),
    ...turnStart(game),
    ...yields(game)
  );
};

register(defaultGame);

export default register;
