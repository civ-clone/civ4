import { CombatGame, promoted } from './modifiers';
import { Game } from '@civ-clone/core-game';
import { Outcome, canDefend, withdrawal } from './battle';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { defines } from '../../tables/defines';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { isCityTo } from '../../improvements/lib/fort';
import { unitEntry } from '../unitTable';

/**
 * What `attacker`'s shot does to one of the units around its target: the damage it adds, and the most it takes them to.
 *  Null for one that its kind can't hurt so.
 */
export const shellOn = (
  attacker: Unit,
  target: Unit,
  game: Pick<CombatGame, 'unitImprovements'>
): { damage: number; most: number } | null => {
  const entry = unitEntry(attacker),
    theirs = unitEntry(target),
    strength = Math.floor(
      ((entry?.combat ?? 0) * (entry?.collateralDamage ?? 0)) / 100
    ),
    limit = entry?.collateralDamageLimit ?? 0,
    their = theirs?.combat ?? 0;

  if (
    strength === 0 ||
    theirs?.unitCombatCollateralImmunes?.[entry?.combatType ?? '']
  ) {
    return null;
  }

  const factor = Math.floor((strength + their + 1) / 2),
    ratio = (strength + factor) / (their + factor);

  return {
    damage: Math.floor(
      (Math.floor(defines.COLLATERAL_COMBAT_DAMAGE * ratio) *
        (100 + promoted(attacker, 'collateralDamageChange', game)) *
        Math.max(
          0,
          100 - promoted(target, 'collateralDamageProtection', game)
        )) /
        10000
    ),
    most: Math.min(limit, Math.floor(limit * ratio)),
  };
};

/** How much damage `attacker`'s shot takes the units around its target to: one that starts further gone is left as it is. */
export const collateralDamage = (
  attacker: Unit,
  target: Unit,
  game: Pick<CombatGame, 'unitImprovements'>
): number => {
  const shell = shellOn(attacker, target, game);

  return shell === null
    ? target.damage()
    : Math.max(
        target.damage(),
        Math.min(target.damage() + shell.damage, shell.most)
      );
};

/**
 * What a battle does to the others with `defender`, on its tile: shells fall among them, whoever wins, and horsemen who
 *  win or get away ride down the guns. Shells never finish one of them off, but horsemen may.
 */
export const strikeAround = (
  attacker: Unit,
  defender: Unit,
  outcome: Outcome,
  random: () => number,
  game: CombatGame & Pick<Game, 'interactions' | 'rules' | 'units'>
): void => {
  const entry = unitEntry(attacker),
    others = game.units
      .getByTile(defender.tile())
      .filter(
        (unit) =>
          unit !== defender &&
          areEnemies(attacker.player(), unit.player(), game) &&
          canDefend(unit) &&
          isSeenBy(unit, attacker.player(), game.rules)
      ),
    most = entry?.collateralDamageMaxUnits ?? 0,
    hurt = (unit: Unit, damage: number): void => {
      if (damage >= unit.hitPoints()[1]) {
        unit.destroy(attacker.player());
      } else if (damage > unit.damage()) {
        unit.setDamage(damage);
      }
    };

  if ((entry?.collateralDamage ?? 0) > 0) {
    others
      // The soundest are the likeliest to be hit.
      .map((unit): [Unit, number] => [
        unit,
        (random() + Number.EPSILON) * unit.hitPoints()[0],
      ])
      .sort(([, a], [, b]) => b - a)
      .slice(0, most)
      .forEach(([unit]) => hurt(unit, collateralDamage(attacker, unit, game)));
  }

  if (
    (outcome.ended !== 'attacker' && outcome.ended !== 'withdrew') ||
    isCityTo(defender.tile(), defender.player(), game)
  ) {
    return;
  }

  const odds =
      (outcome.defenderOdds * (100 - withdrawal(attacker, game))) / 100,
    flanked = others.flatMap((unit): [Unit, number][] => {
      const percent =
        entry?.flankingStrikes?.[unitEntry(unit)?.class ?? ''] ?? 0;

      if (
        percent <= 0 ||
        Math.floor(random() * defines.COMBAT_DIE_SIDES) < odds
      ) {
        return [];
      }

      return [
        [
          unit,
          Math.min(
            unit.damage() +
              Math.floor((percent * outcome.defenderDamage) / 100),
            entry?.collateralDamageLimit ?? 0
          ),
        ],
      ];
    });

  for (let left = Math.min(flanked.length, most); left > 0; left--) {
    const [[unit, damage]] = flanked.splice(
      Math.floor(random() * flanked.length),
      1
    );

    hurt(unit, damage);
  }
};
