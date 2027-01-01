"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workerJob = exports.WorkerJob = void 0;
const DelayedAction_1 = require("@civ-clone/core-unit/DelayedAction");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const MovementCost_1 = require("@civ-clone/core-unit/Rules/MovementCost");
const registerDelayedAction_1 = require("@civ-clone/core-unit/registerDelayedAction");
/** A job that takes a worker turns, as long as its `MovementCost` rule says. */
class WorkerJob extends DelayedAction_1.DelayedAction {
    perform() {
        const { busy, handler } = this.constructor, [work = 0] = this.ruleRegistry()
            .process(MovementCost_1.MovementCost, this.unit(), this)
            .sort((a, b) => b - a);
        super.perform(work, handler, busy);
        // A boat that's done is used up.
        if (!this.unit().destroyed()) {
            this.ruleRegistry().process(Moved_1.default, this.unit(), this);
        }
    }
}
exports.WorkerJob = WorkerJob;
/** `Job`'s, known by `BusyRule` while it's done and by what `complete` does in the end. */
const workerJob = (JobType, BusyRule, complete) => {
    JobType.busy = BusyRule;
    JobType.handler = `civ4-unit:${JobType.name}:complete`;
    (0, registerDelayedAction_1.registerDelayedAction)({
        BusyRule,
        handler: JobType.handler,
        action: (unit, context) => new JobType(unit.tile(), unit.tile(), unit, context.rules, context.turn, context.pendingEffects),
        complete: (unit, pendingEffect, action) => complete(unit, action),
    });
};
exports.workerJob = workerJob;
//# sourceMappingURL=WorkerJob.js.map