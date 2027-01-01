import { Game, defaultGame } from '@civ-clone/core-game';
import { LEADER_CELEBRATION } from './lib/celebration';
import { getRules as celebrate } from './Rules/Player/celebrate';
import { getRules as cityYield } from './Rules/City/yield';
import { getRules as destroyed } from './Rules/City/destroyed';
import { getRules as garrison } from './Rules/Unit/garrison';
import { getRules as idle } from './Rules/City/idle';
import { registerCityStatusHandler } from '@civ-clone/base-city-happiness-status/lib/cityStatus';
import { getRules as turnStart } from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  // With the rules, so that a celebration in a saved game can still end.
  registerCityStatusHandler(
    LEADER_CELEBRATION,
    'city:leader-celebration-ended',
    game.pendingEffects,
    game.engine
  );

  game.rules.register(
    ...celebrate(game),
    ...cityYield(game),
    ...destroyed(game),
    ...idle(),
    ...garrison(game),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
