"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Actions = require("../../Actions");
const stepCost_1 = require("../../lib/stepCost");
const work_1 = require("../../lib/work");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Actions_1 = require("@civ-clone/library-unit/Actions");
const MovementCost_1 = require("@civ-clone/core-unit/Rules/MovementCost");
const workerJobs_1 = require("../../workerJobs");
const getRules = (game) => [
    new MovementCost_1.default('civ4-unit:unit/movement-cost/move', new Criterion_1.default((unit, action) => action instanceof Actions_1.Move), new Effect_1.default((unit, action) => 
    // Whoever's aboard goes where their ship goes.
    game.transports.hasUnit(unit) &&
        game.transports.getByUnit(unit).transport().tile() === action.to()
        ? 0
        : (0, stepCost_1.stepCost)(unit, action.from(), action.to(), game))),
    ...workerJobs_1.workerJobs.map(({ job, build }) => new MovementCost_1.default(`civ4-unit:unit/movement-cost/action/${job.name}`, new Criterion_1.default((unit, action) => action instanceof job), 
    // What there is to do, but for what's done of it at once, on the turn it's ordered.
    new Effect_1.default((unit, action) => Math.max(0, (0, work_1.jobWork)(build, action.to(), game) - (0, work_1.workRateOf)(unit, game))))),
    new MovementCost_1.default('civ4-unit:unit/movement-cost/action/rest', new Criterion_1.default((unit, action) => action instanceof Actions.Fortify || action instanceof Actions.Sleep), new Effect_1.default((unit, action) => action instanceof Actions.Fortify ? 1 : 0)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=movementCost.js.map