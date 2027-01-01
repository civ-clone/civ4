import { Game } from '@civ-clone/core-game';
import MakesContact from '@civ-clone/library-diplomacy/Rules/Unit/MakesContact';
/**
 * A unit meets whoever's land it can see, and whoever can see it: from their own land, or from any unit of theirs, if
 *  it isn't hidden from them.
 */
export declare const getRules: (
  game: Pick<Game, 'rules' | 'units'>
) => MakesContact[];
export default getRules;
