import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
/** What a shrine or a headquarters has to bring in a turn to be worth a great person, in about as much as a gold is worth. */
export declare const WORTH_ONE = 5;
/**
 * As its turn begins, before anything else is asked of them, a computer player has a great person put up a shrine for a
 *  religion that's in cities enough, or a corporation's headquarters once its branches would do well, and has them walk to
 *  where it's to stand. What else they could put up, they don't. One held up for too long on the way gives it up.
 */
export declare class Founders extends Strategy {
  #private;
  constructor(game: Game);
  /**
   * What `building` would bring in `player` a turn, by the city it'd stand in, or nothing for what this has no say in: a
   *  corporation opens where it's founded, whether or not it does well there.
   */
  private worthOf;
  /** The best of them all for `unit` to see to, and where it's as good in several places, the one they were on their way to, or else the nearest. */
  private bestFor;
  /** The same, worked out once a turn, and again once it can't be done any more. */
  private targetFor;
  /** Whether `unit` is a computer player's with something to put up, there or on the way: so nothing else is to use it. */
  wants(unit: Unit): boolean;
  handles(action: PlayerAction): boolean;
  /** Has `unit` see to what's best, or go there, and wait there for the rest of the turn. Says whether anything came of it. */
  private send;
  attempt(action: PlayerAction): boolean;
}
export default Founders;
