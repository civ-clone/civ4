import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as playerScore } from './Rules/Player/score';

export const register = (game: Game): void =>
  game.rules.register(...playerScore(game));

register(defaultGame);

export default register;
