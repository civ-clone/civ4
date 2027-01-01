"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const PlayerActions_1 = require("../../PlayerActions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const convert_1 = require("../../lib/convert");
const getRules = (game) => [
    new Action_1.default('civ4-religion:player/action/adopt', 
    // After what has to be done.
    new Priorities_1.Low(), new Effect_1.default((player) => (0, convert_1.religionsToAdopt)(player, game).map((religion) => new PlayerActions_1.AdoptReligion(player, religion)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map