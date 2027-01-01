import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as unitStrength } from './Rules/Unit/strength';

export const register = (game: Game): void =>
  game.rules.register(...unitStrength());

register(defaultGame);

export default register;
