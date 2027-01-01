"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const mood_1 = require("../../lib/mood");
const getRules = (game) => [
    new Yield_1.default('civ4-happiness:city/yield', new Effect_1.default((city) => (0, mood_1.moodOf)(city, game).map(([amount, source]) => amount > 0
        ? new Yields_1.Happiness(amount, source)
        : new Yields_1.Unhappiness(-amount, source)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map