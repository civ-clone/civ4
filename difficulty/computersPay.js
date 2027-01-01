"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computersPay = void 0;
const era_1 = require("../science/lib/era");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("./level");
/**
 * What something that costs `cost` costs `player`: the same for a person, and for the barbarians, but the percentage
 *  that the game's level gives for a computer player, and less with each era they reach at the harder ones. Never less than `least`.
 */
const computersPay = (player, cost, percentOf, { clients, difficulty, playerResearch, }, least = 1) => {
    var _a;
    if ((0, isHuman_1.default)(player, clients) || (0, isBarbarian_1.default)(player)) {
        return cost;
    }
    const level = (0, level_1.levelNumbers)(difficulty), perEra = ((_a = level.aiPerEraModifier) !== null && _a !== void 0 ? _a : 0) *
        (0, era_1.eraIndex)(playerResearch.getByPlayer(player));
    return Math.max(least, Math.floor((Math.floor((cost * percentOf(level)) / 100) *
        Math.max(0, 100 + perEra)) /
        100));
};
exports.computersPay = computersPay;
exports.default = exports.computersPay;
//# sourceMappingURL=computersPay.js.map