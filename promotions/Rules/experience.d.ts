import { Game } from '@civ-clone/core-game';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** What beating `loser` teaches, by the strengths the two fought at: more the stronger it was. */
export declare const battleExperience: (
  loser: Unit,
  loserAttacked: boolean,
  loserStrength: number,
  winnerStrength: number
) => number;
/**
 * What units learn from fighting, and how much of it each level takes. Beasts have little to teach, and barbarians not
 *  much more: a unit that knows that much learns nothing from them.
 */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
) => Rule<any[], any>[];
export default getRules;
