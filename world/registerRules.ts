import { Game, defaultGame } from '@civ-clone/core-game';
import built from './Rules/World/built';
import pickGenerator from './Rules/WorldGenerator/pick-generator';
import tileYield from './Rules/Tile/yield';

export const register = (game: Game): void =>
  game.rules.register(
    ...built(game.terrainFeatures, game.rng),
    ...pickGenerator(game),
    ...tileYield(game.terrainFeatures)
  );

register(defaultGame);

export default register;
