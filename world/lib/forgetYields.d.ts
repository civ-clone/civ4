import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** Has what each of `tiles` makes worked out again, for every player. */
export declare const forgetYields: (
  { players }: Pick<Game, 'players'>,
  ...tiles: Tile[]
) => void;
export default forgetYields;
