import * as Actions from '../../Actions';
import { StepGame, stepCost } from '../../lib/stepCost';
import { jobWork, workRateOf } from '../../lib/work';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Move } from '@civ-clone/library-unit/Actions';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Unit from '@civ-clone/core-unit/Unit';
import { workerJobs } from '../../workerJobs';

export const getRules = (
  game: StepGame &
    Pick<
      Game,
      | 'cities'
      | 'cityImprovements'
      | 'clients'
      | 'difficulty'
      | 'extension'
      | 'transports'
    >
): MovementCost[] => [
  new MovementCost(
    'civ4-unit:unit/movement-cost/move',
    new Criterion(
      (unit: Unit, action: Action): boolean => action instanceof Move
    ),
    new Effect((unit: Unit, action: Action): number =>
      // Whoever's aboard goes where their ship goes.
      game.transports.hasUnit(unit) &&
      game.transports.getByUnit(unit).transport().tile() === action.to()
        ? 0
        : stepCost(unit, action.from(), action.to(), game)
    )
  ),

  ...workerJobs.map(
    ({ job, build }) =>
      new MovementCost(
        `civ4-unit:unit/movement-cost/action/${job.name}`,
        new Criterion(
          (unit: Unit, action: Action): boolean => action instanceof job
        ),
        // What there is to do, but for what's done of it at once, on the turn it's ordered.
        new Effect((unit: Unit, action: Action): number =>
          Math.max(
            0,
            jobWork(build, action.to(), game) - workRateOf(unit, game)
          )
        )
      )
  ),
  new MovementCost(
    'civ4-unit:unit/movement-cost/action/rest',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        action instanceof Actions.Fortify || action instanceof Actions.Sleep
    ),
    new Effect((unit: Unit, action: Action): number =>
      action instanceof Actions.Fortify ? 1 : 0
    )
  ),
];

export default getRules;
