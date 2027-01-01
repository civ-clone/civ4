import { Game, defaultGame } from '@civ-clone/core-game';
import added from './Rules/Player/added';
import { getRules as income } from './Rules/Treasury/income';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void =>
  game.rules.register(...added(game), ...income(game), ...turnStart(game));

register(defaultGame);

export default register;
