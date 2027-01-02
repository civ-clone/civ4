import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Once a player's cities have made what they do. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
