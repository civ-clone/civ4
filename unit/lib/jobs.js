"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workFromNextTurn = exports.leaveLostJobs = exports.jobOf = void 0;
const workerJobs_1 = require("../workerJobs");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const CanImprove_1 = require("@civ-clone/base-unit-action-rules/lib/CanImprove");
const sharedWork_1 = require("@civ-clone/core-unit/sharedWork");
const work_1 = require("./work");
/** The job `unit` is at, if it's at one. */
const jobOf = (unit) => {
    const busy = unit.busy();
    return busy === null
        ? undefined
        : workerJobs_1.workerJobs.find((known) => busy instanceof known.busy);
};
exports.jobOf = jobOf;
const mayStillBeDone = (unit, { build, improvement }, game) => improvement === null
    ? (0, work_1.mayClear)(unit, unit.tile(), build.featureStructs[0].featureType, game)
    : game.rules
        .get(Available_1.default)
        .some((rule) => rule.validate(unit.tile(), improvement, unit.player())) && (0, CanImprove_1.canImprove)(unit.tile(), improvement, unit.player(), game.rules);
/**
 * Has each of `units` leave its job if it couldn't be begun now: what it needed has gone, somebody has done better, or
 *  peace was made.
 */
const leaveLostJobs = (units, game) => units.forEach((unit) => {
    const job = (0, exports.jobOf)(unit);
    if (job === undefined || mayStillBeDone(unit, job, game)) {
        return;
    }
    unit.setBusy();
    unit.setActive();
    game.pendingEffects.unregister(...game.pendingEffects.getByTarget(unit));
});
exports.leaveLostJobs = leaveLostJobs;
/**
 * A turn's work is done as it's ordered, and after that as each turn ends. The engine does it as the next begins, which
 *  is the same but for the first, as that turn's has been done: `unit`, just given a job, next works a turn later.
 */
const workFromNextTurn = (unit, { pendingEffects, turn }) => pendingEffects
    .getByTarget(unit)
    .filter(sharedWork_1.countsWork)
    .forEach((effect) => {
    const data = effect.data();
    effect.setData({
        ...data,
        endTurn: String(Number(data.endTurn) + 1),
        worked: String(turn.value() + 1),
    });
});
exports.workFromNextTurn = workFromNextTurn;
//# sourceMappingURL=jobs.js.map