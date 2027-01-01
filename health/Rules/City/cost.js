"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_2 = require("../../../city/Yields");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** Those who are ill eat as much food again. */
const getRules = () => [
    new Cost_1.default('civ4-health:city/cost/unhealthiness', new Effect_1.default((city, yields) => {
        const [health, unhealthiness] = (0, reduceYields_1.reduceYields)(yields, Yields_1.Health, Yields_1.Unhealthiness);
        return unhealthiness > health
            ? [new Yields_2.Food(health - unhealthiness, Yields_1.Unhealthiness.name)]
            : [];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map