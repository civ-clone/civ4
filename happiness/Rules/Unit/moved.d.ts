import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves. */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
