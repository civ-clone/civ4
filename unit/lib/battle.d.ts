import { CombatGame } from './modifiers';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** One side of a battle. */
export interface Side {
  /** What it fights at, hurt as it is. */
  strength: number;
  /** Between that and what it would fight at unhurt: what it hits with. */
  firepower: number;
  hitPoints: number;
  /** The rounds it can't be hurt in, as it strikes first. */
  firstStrikes: number;
}
/** How a battle is fought between two sides: what doesn't change from round to round. */
export interface Terms {
  /** How often the defender wins a round, of `COMBAT_DIE_SIDES`. */
  defenderOdds: number;
  attackerDamage: number;
  defenderDamage: number;
}
/** How one came out. */
export interface Outcome extends Terms {
  attackerLost: number;
  defenderLost: number;
  /** The attacker got away at the last, or went no further with a defender it can only hurt so much. */
  ended: 'attacker' | 'defender' | 'withdrew' | 'limit';
}
/** What a round costs each side, and how often the defender wins it, by their strengths and what they hit with. */
export declare const termsOf: (attacker: Side, defender: Side) => Terms;
/**
 * Fights a battle a round at a time, until one side is gone, or the attacker withdraws (as often as `withdrawal`, in
 *  percent, where it would be gone) or has hurt the defender by as much as it can (`limit`). Each of the first rounds belongs
 *  to whoever strikes first, who loses nothing by losing it.
 */
export declare const fight: (
  attacker: Side,
  defender: Side,
  random: () => number,
  {
    limit,
    terms,
    withdrawal,
  }?: {
    limit?: number;
    terms?: Terms;
    withdrawal?: number;
  }
) => Outcome;
/** What's left of `unit`, as a share of what it has whole. */
export declare const soundness: (unit: Unit) => number;
/** Whether `unit` can defend itself where it is: not with no strength, nor a land unit aboard a ship. */
export declare const canDefend: (
  unit: Unit,
  { cities }: Pick<Game, 'cities'>
) => boolean;
/** Whether `attacker` can do any more to `defender`: some only hurt others so far. */
export declare const canHurt: (attacker: Unit, defender: Unit) => boolean;
/** What `unit` attacks at, whole: nothing takes from it, as what helps or hinders it is its defender's. */
export declare const attackOf: (
  unit: Unit,
  game: Pick<CombatGame, 'unitImprovements'>
) => number;
/** How many rounds `unit` strikes first in against `other`, at least, and how many more it may. */
export declare const firstStrikes: (
  unit: Unit,
  other: Unit,
  game: CombatGame
) => [sure: number, chance: number];
/** How likely `unit` is to get away when it would be lost attacking, in percent. None does from a ship. */
export declare const withdrawal: (unit: Unit, game: CombatGame) => number;
/** `unit` as a side, fighting at `strength` of its own as it is now. */
export declare const sideOf: (
  unit: Unit,
  strength: number,
  strikes: number
) => Side;
