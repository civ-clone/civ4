import Created from '@civ-clone/core-unit/Rules/Created';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves or is lost. */
export declare const getRules: (game: Game) => (Created | Destroyed | Moved)[];
export default getRules;
