import { Game } from '@civ-clone/core-game';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
/** What corporations bring a city: what their branches make of its resources, and what they're paid where they're run from. */
export declare const getRules: (game: Game) => YieldRule[];
export default getRules;
