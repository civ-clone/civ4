import { Action } from '@civ-clone/core-unit/Rules/Action';
import { Game } from '@civ-clone/core-game';
/** An Executive in a city may open a branch of theirs there, if their player can pay for it. */
export declare const getRules: (game: Game) => Action[];
export default getRules;
