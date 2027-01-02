import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** The chance at which a soldier takes on somebody it comes across, or the last who hold a city. */
export declare const GOOD_CHANCE = 0.65;
/** And the chance at which one goes on with an assault that has begun. */
export declare const FAIR_CHANCE = 0.3;
/**
 * How a computer player's soldiers take a city: they gather in the nearest of their own, and only once there are enough
 *  go for it, together, rather than each as it's trained and to no end.
 */
export declare class Sieges extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
/** Calls those of `player`'s soldiers that are resting in its cities and can be spared to the siege there is, if there is one. */
export declare const callOut: (player: Player, game: Game) => void;
export default Sieges;
