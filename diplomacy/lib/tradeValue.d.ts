import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * `to` has had something of `from` that's worth `worth` gold to them, for something back or as a gift (`isGift`), which
 *  they remember. So do the leaders who like `to` least of anybody.
 */
export declare const countTrade: (
  from: Player,
  to: Player,
  worth: number,
  isGift: boolean,
  game: Game
) => void;
/**
 * The most gold `leader` has for `other` in all its deals with them: more, the more people it has and the longer it has
 *  known them, as far as its own numbers let it, and less what they've had of it already. The original also keeps back what
 *  it's about to lose, if it's losing any.
 */
export declare const goldFor: (
  leader: Player,
  other: Player,
  game: Game
) => number;
export default countTrade;
