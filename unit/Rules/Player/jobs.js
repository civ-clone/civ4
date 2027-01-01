"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const workerJobs_1 = require("../../workerJobs");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const CanImprove_1 = require("@civ-clone/base-unit-action-rules/lib/CanImprove");
const work_1 = require("../../lib/work");
const stillWanted = (unit, { build, improvement }, game) => improvement === null
    ? (0, work_1.mayClear)(unit, unit.tile(), build.featureStructs[0].featureType, game)
    : game.rules
        .get(Available_1.default)
        .some((rule) => rule.validate(unit.tile(), improvement, unit.player())) && (0, CanImprove_1.canImprove)(unit.tile(), improvement, unit.player(), game.rules);
/** A job is left as soon as it couldn't be begun: what it needed has gone, somebody has done better, or peace was made. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-unit:player/turn-start/leave-jobs', 
    // Before any of them is done.
    new High_1.default(), new Effect_1.default((player) => game.units.getByPlayer(player).forEach((unit) => {
        const busy = unit.busy(), job = busy === null
            ? undefined
            : workerJobs_1.workerJobs.find((known) => busy instanceof known.busy);
        if (job === undefined || stillWanted(unit, job, game)) {
            return;
        }
        unit.setBusy();
        unit.setActive();
        game.pendingEffects.unregister(...game.pendingEffects.getByTarget(unit));
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=jobs.js.map