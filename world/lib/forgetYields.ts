import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';

/** Has what each of `tiles` makes worked out again, for every player. */
export const forgetYields = (
  { players }: Pick<Game, 'players'>,
  ...tiles: Tile[]
): void =>
  tiles.forEach((tile) => {
    tile.clearYieldCache(null);
    players.forEach((player) => tile.clearYieldCache(player));
  });

export default forgetYields;
