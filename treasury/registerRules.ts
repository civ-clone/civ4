import { Game, defaultGame } from '@civ-clone/core-game';
import added from './Rules/Player/added';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void =>
  game.rules.register(...added(game), ...turnStart(game));

register(defaultGame);

export default register;
