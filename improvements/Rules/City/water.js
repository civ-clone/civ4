"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const waterChanged_1 = require("../../lib/waterChanged");
/** A city carries water to the farms about it, so they're worked out again when one is founded or is no more. */
const getRules = (game) => [
    new Created_1.default('civ4-improvements:city/created/water', new Priorities_1.Low(), new Effect_1.default((city) => (0, waterChanged_1.waterChanged)(game, city.tile()))),
    new Destroyed_1.default('civ4-improvements:city/destroyed/water', new Priorities_1.Low(), new Effect_1.default((city) => (0, waterChanged_1.waterChanged)(game, city.tile()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=water.js.map