import {
  JobGame,
  jobOf,
  leaveLostJobs,
  workFromNextTurn,
} from '../../lib/jobs';
import Action from '@civ-clone/core-unit/Action';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FeatureCleared from '../../../improvements/Rules/FeatureCleared';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { workerJobs } from '../../workerJobs';

/** What becomes of a job once it's ordered, and of the others on a tile once one of them is done. */
export const getRules = (game: JobGame): (Built | FeatureCleared | Moved)[] => {
  const leave = (tile: Tile): void =>
    leaveLostJobs(game.units.getByTile(tile), game);

  return [
    new Moved(
      'civ4-unit:unit/moved/job-ordered',
      // It's told of a job that's done too, when it's no longer at one.
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          jobOf(unit) !== undefined &&
          workerJobs.some(({ job }) => action instanceof job)
      ),
      new Effect((unit: Unit): void => workFromNextTurn(unit, game))
    ),
    new Built(
      'civ4-unit:tile-improvement/built/leave-jobs',
      new Low(),
      new Effect(leave)
    ),
    new FeatureCleared(
      'civ4-unit:tile/feature-cleared/leave-jobs',
      new Low(),
      new Effect(leave)
    ),
  ];
};

export default getRules;
