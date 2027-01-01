"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
const SharedWork_1 = require("@civ-clone/core-unit/Rules/SharedWork");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SharedJob_1 = require("@civ-clone/core-unit/Rules/SharedJob");
const WorkRate_1 = require("@civ-clone/core-unit/Rules/WorkRate");
const work_1 = require("../../lib/work");
const workerJobs_1 = require("../../workerJobs");
/** Workers at the same job on a tile do it together. */
const getRules = (game) => [
    new SharedJob_1.default('civ4-unit:unit/shared-job/worker-jobs', new Criterion_1.default((BusyRule) => workerJobs_1.workerJobs.some(({ busy }) => busy === BusyRule)), new Effect_1.default(() => true)),
    new SharedWork_1.default('civ4-unit:unit/shared-work', new Effect_1.default(() => ({ keepsWork: false, units: game.units }))),
    new WorkRate_1.default('civ4-unit:unit/work-rate', new Criterion_1.default((unit) => unit.hasTrait(Terraforms_1.Terraforms)), new Effect_1.default((unit) => (0, work_1.workRateOf)(unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=sharedWork.js.map