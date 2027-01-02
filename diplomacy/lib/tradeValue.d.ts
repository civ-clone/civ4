import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * `to` has had something of `from` that's worth `worth` to them, for something back or as a gift (`isGift`), which they
 *  remember. So do the leaders who like `to` least of anybody.
 */
export declare const countTrade: (
  from: Player,
  to: Player,
  worth: number,
  isGift: boolean,
  game: Game
) => void;
export default countTrade;
