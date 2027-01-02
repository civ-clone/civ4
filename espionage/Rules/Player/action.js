"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const PlayerActions_1 = require("../../PlayerActions");
const points_1 = require("../../lib/points");
const getRules = (game) => [
    new Action_1.default('civ4-espionage:player/action/weigh', 
    // After what has to be done.
    new Priorities_1.Low(), new Effect_1.default((player) => (0, points_1.rivalsOf)(player, game).map((rival) => new PlayerActions_1.WeighRival(player, rival)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map