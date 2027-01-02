import { Game, defaultGame } from '@civ-clone/core-game';
import WarWeariness from '@civ-clone/base-war-weariness/WarWeariness';
import { getRules as battleFought } from './Rules/Unit/battle-fought';
import { getRules as captured } from './Rules/City/captured';
import { getRules as defeated } from './Rules/Player/defeated';
import { getRules as struck } from './Rules/Unit/struck';
import { getRules as turnEnd } from './Rules/Turn/end';

export const register = (game: Game): void => {
  game.classes.register(WarWeariness);

  game.rules.register(
    ...battleFought(game),
    ...captured(game),
    ...defeated(game),
    ...struck(game),
    ...turnEnd(game)
  );
};

register(defaultGame);

export default register;
