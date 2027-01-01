import { Game, defaultGame } from '@civ-clone/core-game';
import built from './Rules/World/built';
import pickStartTile from './Rules/Player/pick-start-tile';
import pickGenerator from './Rules/WorldGenerator/pick-generator';
import start from './Rules/Engine/start';
import terrainChanged from './Rules/Tile/terrain-changed';
import tileYield from './Rules/Tile/yield';

export const register = (game: Game): void =>
  game.rules.register(
    ...built(game),
    ...pickGenerator(game),
    ...pickStartTile(game),
    ...start(game),
    ...terrainChanged(game),
    ...tileYield(game)
  );

register(defaultGame);

export default register;
