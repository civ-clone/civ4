import { DelayedAction } from '@civ-clone/core-unit/DelayedAction';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import Unit from '@civ-clone/core-unit/Unit';
/** A job that takes a worker turns, as long as its `MovementCost` rule says. */
export declare class WorkerJob extends DelayedAction {
  static busy: typeof Busy;
  static handler: string;
  perform(): void;
}
export type WorkerJobType = typeof WorkerJob;
/** `Job`'s, known by `BusyRule` while it's done and by what `complete` does in the end. */
export declare const workerJob: (
  JobType: WorkerJobType,
  BusyRule: typeof Busy,
  complete: (unit: Unit, action: WorkerJob) => void
) => void;
