import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** What follows from a move, as in any of the games. */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
