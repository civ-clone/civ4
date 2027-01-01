import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/** Which units a city may train, besides what each needs (`Requirements`). */
export declare const getRules: (game: Game) => Build[];
export default getRules;
