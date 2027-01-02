import { Game, defaultGame } from '@civ-clone/core-game';
import globalWarming from './Rules/Turn/global-warming';

export const register = (game: Game): void =>
  game.rules.register(...globalWarming(game));

register(defaultGame);

export default register;
