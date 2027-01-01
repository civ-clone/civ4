import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import { Game } from '@civ-clone/core-game';
/**
 * A tile has one improvement and one road, so a new one takes the place of the last, and of the woods it had to clear.
 */
export declare const getRules: (game: Game) => Built[];
export default getRules;
