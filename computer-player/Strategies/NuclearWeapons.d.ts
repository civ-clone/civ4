import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** Sends a nuclear weapon where it would do its player's enemies the most harm, or keeps it. */
export declare class NuclearWeapons extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default NuclearWeapons;
