import { Terraforms } from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import SharedWork, { WorkSharing } from '@civ-clone/core-unit/Rules/SharedWork';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import Unit from '@civ-clone/core-unit/Unit';
import WorkRate from '@civ-clone/core-unit/Rules/WorkRate';
import { workRateOf } from '../../lib/work';
import { workerJobs } from '../../workerJobs';

/** Workers at the same job on a tile do it together. */
export const getRules = (game: Game): (SharedJob | SharedWork | WorkRate)[] => [
  new SharedJob(
    'civ4-unit:unit/shared-job/worker-jobs',
    new Criterion((BusyRule: typeof Busy): boolean =>
      workerJobs.some(({ busy }) => busy === BusyRule)
    ),
    new Effect((): boolean => true)
  ),
  new SharedWork(
    'civ4-unit:unit/shared-work',
    new Effect((): WorkSharing => ({ keepsWork: false, units: game.units }))
  ),
  new WorkRate(
    'civ4-unit:unit/work-rate',
    new Criterion((unit: Unit): boolean => unit.hasTrait(Terraforms)),
    new Effect((unit: Unit): number => workRateOf(unit, game))
  ),
];

export default getRules;
