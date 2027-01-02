import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How a computer player's Settlers get to where they're going with the beasts about: somebody waits with them in the city
 *  they come from, goes along a step behind, and stays to hold the city they found.
 */
export declare class Escorts extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  /** Has one who's needed to go with Settlers wait for them, rather than see to anything else. */
  attempt(action: PlayerAction): boolean;
}
/** Sends one of the guards left where `founders` came from after them, unless they have one or that leaves a city with none. */
export declare const follow: (founders: Unit, from: Tile, game: Game) => void;
export default Escorts;
