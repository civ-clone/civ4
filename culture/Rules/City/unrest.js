"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const cityCulture_1 = require("../../lib/cityCulture");
/** A city that won't do as it's told makes nothing. */
const getRules = (game) => [
    new CivilDisorder_1.default('civ4-culture:city/civil-disorder/unrest', new Criterion_1.default((city) => (0, cityCulture_1.unrestIn)(city, game) > 0), new Effect_1.default(() => true)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=unrest.js.map