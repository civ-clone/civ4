import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** What a computer player's Work Boats do: each goes to the nearest of its cities' waters with something in them, and stays for good. */
export declare class SeaWorkers extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default SeaWorkers;
