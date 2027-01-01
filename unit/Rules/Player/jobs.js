"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const jobs_1 = require("../../lib/jobs");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const getRules = (game) => [
    new TurnStart_1.default('civ4-unit:player/turn-start/leave-jobs', 
    // Before any of them is done.
    new High_1.default(), new Effect_1.default((player) => (0, jobs_1.leaveLostJobs)(game.units.getByPlayer(player), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=jobs.js.map