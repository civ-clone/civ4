import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
/** What a city may carry out, besides the advance each needs (`Requirements`). */
export declare const getRules: (game: Game) => (Build | ProcessYield)[];
export default getRules;
