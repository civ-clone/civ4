import { Game, defaultGame } from '@civ-clone/core-game';
import year from './Rules/Turn/year';

export const register = (game: Game): void => game.rules.register(...year());

register(defaultGame);

export default register;
