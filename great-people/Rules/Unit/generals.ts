import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import { Game } from '@civ-clone/core-game';
import Effect from '@civ-clone/core-rule/Effect';
import GreatPersonThreshold from '@civ-clone/core-great-person/Rules/GreatPersonThreshold';
import Retreated from '@civ-clone/base-unit-action-attack/Rules/Retreated';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { battleExperience } from '../../../promotions/Rules/experience';
import { defines } from '../../../tables/defines';
import { greatGeneralThresholdRules } from '@civ-clone/base-great-general/greatGenerals';
import { learnOfBattle } from '../../lib/generals';

const prefix = 'civ4-great-people',
  {
    EXPERIENCE_FROM_WITHDRAWL,
    GREAT_GENERALS_THRESHOLD,
    GREAT_GENERALS_THRESHOLD_INCREASE,
    GREAT_GENERALS_THRESHOLD_INCREASE_TEAM,
  } = defines,
  // A player's own, and what anybody's in their team adds, themself too.
  step =
    (GREAT_GENERALS_THRESHOLD *
      (GREAT_GENERALS_THRESHOLD_INCREASE +
        GREAT_GENERALS_THRESHOLD_INCREASE_TEAM)) /
    100;

/** Great Generals come of what units learn by fighting, each dearer than the last, and twice as much so after the tenth. */
export const getRules = (
  game: Game
): (BattleFought | GreatPersonThreshold | Retreated)[] => [
  ...greatGeneralThresholdRules(game, {
    prefix,
    numbers: {
      first: GREAT_GENERALS_THRESHOLD,
      step,
      until: GREAT_GENERALS_THRESHOLD + step * 9,
      after: step * 2,
    },
  }),
  new BattleFought(
    `${prefix}:unit/battle-fought/great-general`,
    new Effect(
      (
        winner: Unit,
        loser: Unit,
        action: UnitAction,
        attack: number,
        defence: number
      ): void => {
        const attacked = action.unit() === loser;

        learnOfBattle(
          winner.player(),
          loser.player(),
          attacked
            ? battleExperience(loser, true, attack, defence)
            : battleExperience(loser, false, defence, attack),
          action.to(),
          game
        );
      }
    )
  ),
  new Retreated(
    `${prefix}:unit/retreated/great-general`,
    new Effect(
      (unit: Unit, from: Unit, to: Tile, action: UnitAction): void =>
        learnOfBattle(
          unit.player(),
          from.player(),
          EXPERIENCE_FROM_WITHDRAWL,
          action.to(),
          game
        )
    )
  ),
];

export default getRules;
