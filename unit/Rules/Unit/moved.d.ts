import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** Fewer moves than this are none: the least a step costs is a tenth of one, by rail. */
export declare const SPENT = 0.05;
/** What follows from a move, as in any of the games. */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
