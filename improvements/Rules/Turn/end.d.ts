import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How much what `player` has worked grows each turn: twice as much, for those who let everybody go free. */
export declare const growthRate: (player: Player, game: Game) => number;
/** A Cottage somebody works becomes a Hamlet in time, and that a Village, and that a Town. */
export declare const getRules: (game: Game) => End[];
export default getRules;
