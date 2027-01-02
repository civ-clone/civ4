import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How much good the Internet would do `player`: more, the more others know that they don't. Ours. */
export declare const internetScore: (player: Player, game: Game) => number;
export default internetScore;
