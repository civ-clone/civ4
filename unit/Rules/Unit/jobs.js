"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const jobs_1 = require("../../lib/jobs");
const Built_1 = require("@civ-clone/core-tile-improvement/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FeatureCleared_1 = require("../../../improvements/Rules/FeatureCleared");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const workerJobs_1 = require("../../workerJobs");
/** What becomes of a job once it's ordered, and of the others on a tile once one of them is done. */
const getRules = (game) => {
    const leave = (tile) => (0, jobs_1.leaveLostJobs)(game.units.getByTile(tile), game);
    return [
        new Moved_1.default('civ4-unit:unit/moved/job-ordered', 
        // It's told of a job that's done too, when it's no longer at one.
        new Criterion_1.default((unit, action) => (0, jobs_1.jobOf)(unit) !== undefined &&
            workerJobs_1.workerJobs.some(({ job }) => action instanceof job)), new Effect_1.default((unit) => (0, jobs_1.workFromNextTurn)(unit, game))),
        new Built_1.default('civ4-unit:tile-improvement/built/leave-jobs', new Low_1.default(), new Effect_1.default(leave)),
        new FeatureCleared_1.default('civ4-unit:tile/feature-cleared/leave-jobs', new Low_1.default(), new Effect_1.default(leave)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=jobs.js.map