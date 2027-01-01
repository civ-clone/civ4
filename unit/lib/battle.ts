import {
  CombatGame,
  combatBonus,
  isPromoted,
  modified,
  ownAndPromoted,
  promoted,
} from './modifiers';
import Land from '@civ-clone/base-unit-type-land/Land';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../tables/defines';
import { unitEntry } from '../unitTable';

const { COMBAT_DAMAGE, COMBAT_DIE_SIDES, MAX_HIT_POINTS } = defines;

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
export const termsOf = (attacker: Side, defender: Side): Terms => {
  const factor = (attacker.firepower + defender.firepower) / 2,
    damageBy = (theirs: number, ours: number): number =>
      Math.max(
        1,
        Math.floor((COMBAT_DAMAGE * (theirs + factor)) / (ours + factor || 1))
      );

  return {
    // One with no strength at all loses every round, so that there's an end to it between two of them.
    defenderOdds:
      attacker.strength <= 0
        ? COMBAT_DIE_SIDES
        : Math.floor(
            (COMBAT_DIE_SIDES * defender.strength) /
              (attacker.strength + defender.strength)
          ),
    attackerDamage: damageBy(defender.firepower, attacker.firepower),
    defenderDamage: damageBy(attacker.firepower, defender.firepower),
  };
};

/**
 * Fights a battle a round at a time, until one side is gone, or the attacker withdraws (as often as `withdrawal`, in
 *  percent, where it would be gone) or has hurt the defender by as much as it can (`limit`). Each of the first rounds belongs
 *  to whoever strikes first, who loses nothing by losing it.
 */
export const fight = (
  attacker: Side,
  defender: Side,
  random: () => number,
  {
    limit = MAX_HIT_POINTS,
    terms = termsOf(attacker, defender),
    withdrawal = 0,
  }: { limit?: number; terms?: Terms; withdrawal?: number } = {}
): Outcome => {
  const { attackerDamage, defenderDamage, defenderOdds } = terms,
    hurtAlready = MAX_HIT_POINTS - defender.hitPoints;
  let attackerLost = 0,
    defenderLost = 0;

  for (let round = 0; ; round++) {
    const ended = (how: Outcome['ended']): Outcome => ({
      ...terms,
      attackerLost,
      defenderLost,
      ended: how,
    });

    if (Math.floor(random() * COMBAT_DIE_SIDES) < defenderOdds) {
      if (round < attacker.firstStrikes) {
        continue;
      }

      if (
        attackerLost + attackerDamage >= attacker.hitPoints &&
        random() * 100 < withdrawal
      ) {
        return ended('withdrew');
      }

      attackerLost += attackerDamage;

      if (attackerLost >= attacker.hitPoints) {
        return ended('defender');
      }
    } else if (round >= defender.firstStrikes) {
      if (
        Math.min(MAX_HIT_POINTS, hurtAlready + defenderLost + defenderDamage) >
        limit
      ) {
        defenderLost = Math.max(defenderLost, limit - hurtAlready);

        return ended('limit');
      }

      defenderLost += defenderDamage;

      if (defenderLost >= defender.hitPoints) {
        return ended('attacker');
      }
    }
  }
};

/** What's left of `unit`, as a share of what it has whole. */
export const soundness = (unit: Unit): number =>
  unit.hitPoints()[0] / MAX_HIT_POINTS;

/**
 * Whether `unit` can defend itself where it is: not with no strength, nor a land unit aboard a ship, nor a ship in port,
 *  which is for those ashore to hold.
 */
export const canDefend = (unit: Unit): boolean =>
  (unitEntry(unit)?.combat ?? 0) > 0 &&
  (unit instanceof Land
    ? unit.tile().isLand()
    : !(unit instanceof Naval) || unit.tile().isWater());

/** Whether `attacker` can do any more to `defender`: some only hurt others so far. */
export const canHurt = (attacker: Unit, defender: Unit): boolean =>
  defender.damage() <
  (unitEntry(attacker)?.combatLimit ?? defines.MAX_HIT_POINTS);

/** What `unit` attacks at, whole: nothing takes from it, as what helps or hinders it is its defender's. */
export const attackOf = (
  unit: Unit,
  game: Pick<CombatGame, 'unitImprovements'>
): number => modified(unitEntry(unit)?.combat ?? 0, combatBonus(unit, game));

/** Whether nobody strikes first against `unit`. */
const isImmune = (unit: Unit, game: CombatGame): boolean =>
  unitEntry(unit)?.firstStrikeImmune === true ||
  isPromoted(unit, 'immuneToFirstStrikes', game);

/** How many rounds `unit` strikes first in against `other`, at least, and how many more it may. */
export const firstStrikes = (
  unit: Unit,
  other: Unit,
  game: CombatGame
): [sure: number, chance: number] =>
  isImmune(other, game)
    ? [0, 0]
    : [
        ownAndPromoted(unit, 'firstStrikes', game),
        (unitEntry(unit)?.chanceFirstStrikes ?? 0) +
          promoted(unit, 'chanceFirstStrikesChange', game),
      ];

/** How likely `unit` is to get away when it would be lost attacking, in percent. None does from a ship. */
export const withdrawal = (unit: Unit, game: CombatGame): number =>
  unit instanceof Land && unit.tile().isWater()
    ? 0
    : Math.min(
        defines.MAX_WITHDRAWAL_PROBABILITY,
        (unitEntry(unit)?.withdrawalProb ?? 0) +
          promoted(unit, 'withdrawalChange', game)
      );

/** `unit` as a side, fighting at `strength` of its own as it is now. */
export const sideOf = (unit: Unit, strength: number, strikes: number): Side => {
  const whole = strength / (soundness(unit) || 1);

  return {
    strength,
    firepower: (strength + whole) / 2,
    hitPoints: unit.hitPoints()[0],
    firstStrikes: strikes,
  };
};
