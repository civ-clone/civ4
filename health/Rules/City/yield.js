"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const health_1 = require("../../lib/health");
const getRules = (game) => [
    new Yield_1.default('civ4-health:city/yield', new Effect_1.default((city) => (0, health_1.healthOf)(city, game).map(([amount, source]) => amount > 0
        ? new Yields_1.Health(amount, source)
        : new Yields_1.Unhealthiness(-amount, source)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map