import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** What's been worked out of `game`'s tiles under `name`, until what any of them makes may have changed (`forgetYields`). */
export declare const rememberedOf: <T>(
  { players }: Pick<Game, 'players'>,
  name: string
) => Map<Tile, T>;
/** Has what each of `tiles` makes worked out again, for every player. */
export declare const forgetYields: (
  { players }: Pick<Game, 'players'>,
  ...tiles: Tile[]
) => void;
export default forgetYields;
