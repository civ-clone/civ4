import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How far Workers go for a city to hide in: to one further off, they're as well staying where they are. */
export declare const REFUGE_WITHIN = 4;
/** Whoever can't fight leaves their work for the nearest city when an enemy comes, and waits there until they've gone. */
export declare class Refuge extends Strategy {
  #private;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
/** Calls any of `player`'s Workers away from a job that's become dangerous. */
export declare const callIn: (player: Player, game: Game) => void;
export default Refuge;
