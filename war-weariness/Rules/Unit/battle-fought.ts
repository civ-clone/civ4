import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { defines } from '../../../tables/defines';
import { hidesNationality } from '../../../unit/lib/territory';
import { tire } from '../../lib/tire';

/** A battle tires both sides' people, and those of whoever lost the most, above all if they'd begun it. */
export const getRules = (game: Game): BattleFought[] => [
  new BattleFought(
    'civ4-war-weariness:unit/battle-fought',
    new Criterion(
      (winner: Unit, loser: Unit): boolean =>
        !hidesNationality(winner) && !hidesNationality(loser)
    ),
    new Effect((winner: Unit, loser: Unit, action: UnitAction): void => {
      const won = winner.player(),
        lost = loser.player(),
        attackerLost = action.unit() === loser,
        tile = action.to();

      tire(
        lost,
        won,
        tile,
        attackerLost
          ? defines.WW_UNIT_KILLED_ATTACKING
          : defines.WW_UNIT_KILLED_DEFENDING,
        game
      );
      tire(
        won,
        lost,
        tile,
        attackerLost
          ? defines.WW_KILLED_UNIT_DEFENDING
          : defines.WW_KILLED_UNIT_ATTACKING,
        game
      );
    })
  ),
];

export default getRules;
