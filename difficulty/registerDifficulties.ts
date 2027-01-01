import * as levels from './Difficulties';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void =>
  game.availableDifficulties.register(...Object.values(levels));

register(defaultGame);

export default register;
