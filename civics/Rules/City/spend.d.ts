import Rush from '@civ-clone/core-treasury/Rules/Rush';
import { Game } from '@civ-clone/core-game';
import Spend from '@civ-clone/core-treasury/Rules/Spend';
/** Hurrying what a city builds with gold, under a civic that does so. */
export declare const getRules: (game: Game) => (Rush | Spend)[];
export default getRules;
