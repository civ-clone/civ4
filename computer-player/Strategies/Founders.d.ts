import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
/** What a shrine or a headquarters has to bring in a turn to be worth a great person, in about as much as a gold is worth. */
export declare const WORTH_ONE = 5;
/**
 * A computer player has a great person put up a shrine for a religion that's in cities enough, or a corporation's
 *  headquarters once its branches would do well, and has them go to where it's to stand. What else they could put up, they
 *  don't.
 */
export declare class Founders extends Strategy {
  #private;
  constructor(game: Game);
  /** What `building` would bring in a turn, were it in `city`, or nothing for what this has no say in. */
  private worthOf;
  /** The best of them all for `unit` to see to, and where it's as good in several places, the nearest. */
  private bestFor;
  /** Whether `unit` is a computer player's with something to put up, there or on the way: so nothing else is to use it. */
  wants(unit: Unit): boolean;
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default Founders;
