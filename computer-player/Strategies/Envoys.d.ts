import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** What a computer player's Missionaries and Executives do: each goes to the nearest city that could do with what they bring, and waits while there's none. */
export declare class Envoys extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default Envoys;
