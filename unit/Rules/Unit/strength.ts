import { areEnemies } from '../../../diplomacy/lib/enemies';
import { Game } from '@civ-clone/core-game';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  CombatGame,
  defenceModifiers,
  modified,
  totalOf,
} from '../../lib/modifiers';
import {
  attackOf,
  canDefend,
  canHurt,
  firstStrikes,
  soundness,
} from '../../lib/battle';
import DefenderRank from '@civ-clone/core-unit/Rules/DefenderRank';
import Effect from '@civ-clone/core-rule/Effect';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import { isCityTo } from '../../../improvements/lib/fort';
import { unitEntry } from '../../unitTable';

/**
 * What two units fight at: each what it has left of its strength, the defender's with everything that helps and hinders
 *  either of them. And which of those on a tile defends it: the one best able to against this attacker, and with the
 *  least aboard to lose.
 */
export const getRules = (
  game: CombatGame & Pick<Game, 'interactions'>
): (DefenderRank | Strength)[] => [
  new Strength(
    'civ4-unit:unit/strength',
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void => {
        attack.set(
          attack.value() > 0
            ? attackOf(attacker, game) * soundness(attacker)
            : 0
        );
        defence.set(
          modified(
            unitEntry(defender)?.combat ?? 0,
            totalOf(defenceModifiers(defender, attacker, game))
          ) * soundness(defender)
        );
      }
    )
  ),
  new DefenderRank(
    'civ4-unit:unit/defender-rank',
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): number => {
        const worth = (unit: Unit, other: Unit): number => {
            const [sure, chance] = firstStrikes(unit, other, game);

            // Each round it strikes first in is worth 16%.
            return 1 + (16 * sure + 8 * chance) / 100;
          },
          asset = unitEntry(defender)?.asset ?? 1,
          aboard =
            defender instanceof NavalTransport
              ? defender
                  .cargo()
                  .reduce(
                    (total, unit) => total + (unitEntry(unit)?.asset ?? 0),
                    0
                  )
              : 0,
          // One that the attacker goes for before the others, but not in a city.
          isTarget =
            !isCityTo(defender.tile(), defender.player(), game) &&
            (unitEntry(attacker)?.unitCombatTargets?.[
              unitEntry(defender)?.combatType ?? ''
            ] ?? 0) > 0;

        return (
          [
            // Never somebody at peace with it, if there's an enemy there.
            areEnemies(attacker.player(), defender.player(), game),
            canDefend(defender),
            isTarget,
            // Someone who has more to lose to it.
            canHurt(attacker, defender),
          ].reduce((rank, first) => rank * 2 + (first ? 1 : 0), 0) *
            1e6 +
          ((defence.value() * worth(defender, attacker)) /
            worth(attacker, defender)) *
            (asset / (asset + aboard))
        );
      }
    )
  ),
];

export default getRules;
