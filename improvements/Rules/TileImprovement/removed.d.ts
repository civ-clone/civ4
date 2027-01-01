import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
/** An improvement that's taken away is gone. One that's pillaged may leave something: a Town, a Village. */
export declare const getRules: (game: Game) => (Pillaged | Removed)[];
export default getRules;
