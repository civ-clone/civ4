import { Game } from '@civ-clone/core-game';
import Seen from '@civ-clone/base-unit-seen/Rules/Seen';
/**
 * Who sees whose units. Nobody sees a spy, or who is aboard a ship. Submarines and stealth ships are each seen only by what
 *  looks for their kind, in port too, and by nobody's having been there first.
 */
export declare const getRules: (game: Game) => Seen[];
export default getRules;
