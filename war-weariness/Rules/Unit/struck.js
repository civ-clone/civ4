"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Struck_1 = require("../../../nuclear/Rules/Struck");
const defines_1 = require("../../../tables/defines");
const tire_1 = require("../../lib/tire");
/** A nuclear weapon tires everybody it's used on, and its player's own people four times as much, wherever it was. */
const getRules = (game) => [
    new Struck_1.default('civ4-war-weariness:unit/struck', new Effect_1.default((unit, tile, victims) => victims.forEach((victim) => {
        (0, tire_1.tireAnywhere)(victim, unit.player(), defines_1.defines.WW_HIT_BY_NUKE, game);
        (0, tire_1.tireAnywhere)(unit.player(), victim, defines_1.defines.WW_ATTACKED_WITH_NUKE, game);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=struck.js.map