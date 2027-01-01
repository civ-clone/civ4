import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as cityYield } from './Rules/City/yield';

export const register = (game: Game): void =>
  game.rules.register(...cityYield(game));

register(defaultGame);

export default register;
