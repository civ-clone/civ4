import { Game, defaultGame } from '@civ-clone/core-game';
import shaped from './Rules/World/shaped';

export const register = (game: Game): void =>
  game.rules.register(...shaped(game.terrainFeatures, game.rng));

register(defaultGame);

export default register;
