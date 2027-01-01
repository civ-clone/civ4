import { CombatGame } from './modifiers';
import { Game } from '@civ-clone/core-game';
import { Outcome } from './battle';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How much damage `attacker`'s shot takes the units around its target to, and adds to each: one that starts further
 *  gone is left as it is. Nothing of one that its kind can't hurt so.
 */
export declare const collateralDamage: (
  attacker: Unit,
  target: Unit,
  game: Pick<CombatGame, 'unitImprovements'>
) => number;
/**
 * What a battle does to the others with `defender`, on its tile: shells fall among them, whoever wins, and horsemen who
 *  win or get away ride down the guns. Shells never finish one of them off, but horsemen may.
 */
export declare const strikeAround: (
  attacker: Unit,
  defender: Unit,
  outcome: Outcome,
  random: () => number,
  game: CombatGame & Pick<Game, 'interactions' | 'rules' | 'units'>
) => void;
