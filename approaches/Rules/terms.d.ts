import DealValid from '@civ-clone/core-deal/Rules/DealValid';
import { Game } from '@civ-clone/core-game';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermOffered from '@civ-clone/base-diplomacy/Rules/TermOffered';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
/** What a leader asks of a person that isn't theirs to hand over: when it still can be done, and doing it. */
export declare const getRules: (
  game: Game
) => (DealValid | TermCarriedOut | TermInRules | TermOffered | TermValid)[];
export default getRules;
