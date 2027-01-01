"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Buildings_1 = require("../../Buildings");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** A civilization's first city has its Palace, and so has the first it founds after losing every other. */
const getRules = ({ cityImprovements, rules, }) => [
    new Created_1.default('civ4-buildings:city/created/palace', new Criterion_1.default((city) => !(0, isBarbarian_1.default)(city.player())), new Criterion_1.default((city) => (0, capitalChanged_1.capitalOf)(city.player(), Buildings_1.Palace, cityImprovements) === null), new Effect_1.default((city) => {
        new Buildings_1.Palace(city, rules);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map