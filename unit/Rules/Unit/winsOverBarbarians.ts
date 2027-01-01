import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { isBarbarianUnit } from '../../lib/barbarians';
import { wonOverBarbarians } from '../../lib/winsOverBarbarians';

/** Counts a player's wins over barbarians, the first few of which are made easy. */
export const getRules = (game: Pick<Game, 'strategyNotes'>): BattleFought[] => [
  new BattleFought(
    'civ4-unit:unit/battle-fought/wins-over-barbarians',
    new Criterion(
      (winner: Unit, loser: Unit): boolean =>
        isBarbarianUnit(loser) && !isBarbarianUnit(winner)
    ),
    new Effect((winner: Unit): void => wonOverBarbarians(winner.player(), game))
  ),
];

export default getRules;
