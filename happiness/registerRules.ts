import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as garrison } from './Rules/Unit/garrison';
import { getRules as idle } from './Rules/City/idle';
import { getRules as cityYield } from './Rules/City/yield';
import { getRules as turnStart } from './Rules/Player/turn-start';

export const register = (game: Game): void =>
  game.rules.register(
    ...idle(),
    ...cityYield(game),
    ...turnStart(game),
    ...garrison(game)
  );

register(defaultGame);

export default register;
