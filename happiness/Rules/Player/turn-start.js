"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const settle_1 = require("../../lib/settle");
/** Before a player's cities make anything, whoever has become angry since the last turn stops, and whoever no longer is begins. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-happiness:player/turn-start/settle', 
    // After tiles lost to others are left, and before gold and research are collected (`civ4-treasury`).
    new Priority_1.default(940), new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => (0, settle_1.settle)(city, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map