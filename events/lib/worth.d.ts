import { Game } from '@civ-clone/core-game';
import Happening from '../Happening';
/** What the choice the tables call `key` is worth to a computer player, as near as it can tell, with all that may come of it. */
export declare const worthOf: (
  key: string,
  happening: Happening,
  game: Game
) => number;
/** What a computer player does about `happening`, of `choices`. */
export declare const bestOf: (
  choices: string[],
  happening: Happening,
  game: Game
) => string | null;
