import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Unit/action';
import build from './Rules/City/build';
import detonated from './Rules/Unit/detonated';
import meltdown from './Rules/Player/turn-start';

export const register = (game: Game): void =>
  game.rules.register(
    ...action(game),
    ...build(game),
    ...detonated(game),
    ...meltdown(game)
  );

register(defaultGame);

export default register;
