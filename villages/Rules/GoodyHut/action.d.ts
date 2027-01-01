import Action from '@civ-clone/core-goody-hut/Rules/Action';
import { Game } from '@civ-clone/core-game';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
export declare const outcomeOf: (action: GoodyHutAction) => string | undefined;
/** What could come of a unit going into a village. How likely each is comes after (`discovered`). */
export declare const getRules: (game: Game) => Action[];
export default getRules;
