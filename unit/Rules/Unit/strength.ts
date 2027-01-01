import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  CombatGame,
  defenceModifiers,
  modified,
  totalOf,
} from '../../lib/modifiers';
import { attackOf, firstStrikes, soundness } from '../../lib/battle';
import DefenderRank from '@civ-clone/core-unit/Rules/DefenderRank';
import Effect from '@civ-clone/core-rule/Effect';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../../tables/defines';
import { unitEntry } from '../../unitTable';

/**
 * What two units fight at: each what it has left of its strength, the defender's with everything that helps and hinders
 *  either of them. And which of those on a tile defends it: the one best able to against this attacker, with no cargo to lose.
 */
export const getRules = (game: CombatGame): (DefenderRank | Strength)[] => [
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

          return (
            1 + ((sure * 2 + chance) * ((defines.COMBAT_DAMAGE * 2) / 5)) / 100
          );
        };

        return (
          // One that the attacker goes for before the others is who it meets.
          (unitEntry(attacker)?.unitCombatTargets?.[
            unitEntry(defender)?.combatType ?? ''
          ]
            ? 1e6
            : 0) +
          (defence.value() * worth(defender, attacker)) /
            worth(attacker, defender)
        );
      }
    )
  ),
];

export default getRules;
