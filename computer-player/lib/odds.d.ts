import { CombatGame } from '../../unit/lib/modifiers';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How likely `attacker` is to win or get away, if it takes `hitsToWin` rounds won to beat `defender` and
 *  `hitsToLose` lost to be beaten, each round won `chance` of the time.
 */
export declare const winning: (
  chance: number,
  hitsToWin: number,
  hitsToLose: number
) => number;
/** How likely `attacker` is to beat `defender`, at `attack` against `defence`, or to get away from it. */
export declare const oddsOf: (
  attacker: Unit,
  defender: Unit,
  attack: number,
  defence: number,
  game: CombatGame
) => number;
/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
export declare const chanceAgainst: (
  unit: Unit,
  others: Unit[],
  game: Game
) => number;
export default oddsOf;
