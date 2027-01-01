import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type ProgressGame = Pick<Game, 'extension' | 'playerResearch' | 'rules'>;
/** What `player` has still to find out of `advance`. */
export declare const leftOf: (
  player: Player,
  advance: typeof Advance,
  game: ProgressGame
) => number;
/** `player` finds out as much more of `advance`, whether or not they're at it, and knows it if that's all there is. */
export declare const findOut: (
  player: Player,
  advance: typeof Advance,
  amount: number,
  game: ProgressGame,
  source: string
) => void;
export {};
