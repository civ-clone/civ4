import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';

type Players = Game['players'];

const remembered = new WeakMap<Players, Map<string, Map<Tile, unknown>>>();

/** What's been worked out of `game`'s tiles under `name`, until what any of them makes may have changed (`forgetYields`). */
export const rememberedOf = <T>(
  { players }: Pick<Game, 'players'>,
  name: string
): Map<Tile, T> => {
  const all = remembered.get(players) ?? new Map<string, Map<Tile, unknown>>(),
    known = all.get(name) ?? new Map<Tile, unknown>();

  remembered.set(players, all);
  all.set(name, known);

  return known as Map<Tile, T>;
};

/** Has what each of `tiles` makes worked out again, for every player. */
export const forgetYields = (
  { players }: Pick<Game, 'players'>,
  ...tiles: Tile[]
): void => {
  remembered.delete(players);

  tiles.forEach((tile) => {
    tile.clearYieldCache(null);
    players.forEach((player) => tile.clearYieldCache(player));
  });
};

export default forgetYields;
