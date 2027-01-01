import { DelayedAction } from '@civ-clone/core-unit/DelayedAction';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import { BusyContext } from '@civ-clone/core-unit/BusyRegistry';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { MovementCost } from '@civ-clone/core-unit/Rules/MovementCost';
import Unit from '@civ-clone/core-unit/Unit';
import { registerDelayedAction } from '@civ-clone/core-unit/registerDelayedAction';

/** A job that takes a worker turns, as long as its `MovementCost` rule says. */
export class WorkerJob extends DelayedAction {
  static busy: typeof Busy;
  static handler: string;

  perform(): void {
    const { busy, handler } = this.constructor as typeof WorkerJob,
      [work = 0] = this.ruleRegistry()
        .process(MovementCost, this.unit(), this)
        .sort((a, b) => b - a);

    super.perform(work, handler, busy);

    // A boat that's done is used up.
    if (!this.unit().destroyed()) {
      this.ruleRegistry().process(Moved, this.unit(), this);
    }
  }
}

export type WorkerJobType = typeof WorkerJob;

/** `Job`'s, known by `BusyRule` while it's done and by what `complete` does in the end. */
export const workerJob = (
  JobType: WorkerJobType,
  BusyRule: typeof Busy,
  complete: (unit: Unit, action: WorkerJob) => void
): void => {
  JobType.busy = BusyRule;
  JobType.handler = `civ4-unit:${JobType.name}:complete`;

  registerDelayedAction({
    BusyRule,
    handler: JobType.handler,
    action: (unit: Unit, context: BusyContext) =>
      new JobType(
        unit.tile(),
        unit.tile(),
        unit,
        context.rules,
        context.turn,
        context.pendingEffects
      ),
    complete: (unit, pendingEffect, action) =>
      complete(unit, action as WorkerJob),
  });
};
