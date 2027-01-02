import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * What a computer player's spies do: each goes to a city of somebody there's enough to spend on, lies low there, and then
 *  does the best that can be paid for, no two against the same player while there's somebody else to. With nobody to
 *  spy on, they wait at home, where they catch others'.
 */
export declare class Spies extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  /** Has `spy` do the best there is to do here, if they've waited for it, or wait. */
  private work;
  /** Who's worth it, for `spy`: whoever they were sent to before, and those fewest of the others are at. */
  private marksFor;
  /** Has `spy` go to `city`. */
  private send;
  /** The nearest of their own cities that `spy` can get back to, where they aren't in one. */
  private wayHome;
  attempt(action: PlayerAction): boolean;
}
export default Spies;
