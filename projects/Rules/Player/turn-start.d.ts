import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/**
 * Whoever has the Internet learns what those they've met since knew already; and whoever had no city left to begin another
 *  ship in, and has one again, begins it.
 */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
