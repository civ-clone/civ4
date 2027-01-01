"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workAgain = exports.workFromNextTurn = exports.leaveLostJobs = exports.jobOf = void 0;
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
const workOf = (unit, { pendingEffects }) => pendingEffects.getByTarget(unit).filter(sharedWork_1.countsWork).pop();
// The turn it's done, if everybody at it carries on, which is for the player to be told.
const endsOn = (workers, game) => {
    const data = workers.map(([, effect]) => effect.data()), cost = Math.max(...data.map((each) => Number(each.cost)));
    let turn = game.turn.value(), work = Math.max(...data.map((each) => Number(each.work)));
    while (work < cost) {
        turn++;
        const done = workers
            .filter((_, index) => Number(data[index].worked) < turn)
            .reduce((total, [unit]) => total + (0, work_1.workRateOf)(unit, game), 0);
        if (done === 0 && data.every((each) => Number(each.worked) < turn)) {
            break;
        }
        work += done;
    }
    return turn;
};
/**
 * A turn's work is done as it's ordered, and after that as each turn ends. The engine does it as the next begins, which
 *  is the same but for the first, as that turn's has been done: `unit`, just given a job, next works a turn later.
 */
const workFromNextTurn = (unit, game) => {
    const job = (0, exports.jobOf)(unit), own = workOf(unit, game);
    if (own === undefined) {
        return;
    }
    own.setData({ ...own.data(), worked: String(game.turn.value() + 1) });
    const workers = game.units
        .getByTile(unit.tile())
        .filter((other) => other.player() === unit.player() && (0, exports.jobOf)(other) === job)
        .map((other) => [other, workOf(other, game)])
        .filter((each) => each[1] !== undefined), endTurn = String(endsOn(workers, game));
    workers.forEach(([, effect]) => effect.setData({ ...effect.data(), endTurn }));
};
exports.workFromNextTurn = workFromNextTurn;
/**
 * `unit` is called from its job: if it's given it again this turn it has this turn's work to do, unless that's when it
 *  was first given it.
 */
const workAgain = (unit, game) => {
    const own = workOf(unit, game);
    own === null || own === void 0 ? void 0 : own.setData({
        ...own.data(),
        worked: String(Number(own.data().worked) - 1),
    });
};
exports.workAgain = workAgain;
//# sourceMappingURL=jobs.js.map