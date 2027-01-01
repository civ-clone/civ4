import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as idle } from './Rules/City/idle';
import { getRules as cityYield } from './Rules/City/yield';
import { getRules as turnStart } from './Rules/Player/turn-start';
import { getRules as moved } from './Rules/Unit/moved';

export const register = (game: Game): void =>
  game.rules.register(
    ...idle(),
    ...cityYield(game),
    ...turnStart(game),
    ...moved(game)
  );

register(defaultGame);

export default register;
