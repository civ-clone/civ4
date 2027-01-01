"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const civics_1 = require("../../lib/civics");
/** No city does anything while its player's people are between one way of being governed and the next. */
const getRules = (game) => [
    new CivilDisorder_1.default('civ4-civics:city/civil-disorder/anarchy', new Criterion_1.default((city) => (0, civics_1.anarchyFor)(city.player(), game) > 0), new Effect_1.default(() => true)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=anarchy.js.map