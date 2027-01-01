"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const CitizensIdle_1 = require("@civ-clone/base-city-lifecycle/Rules/CitizensIdle");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** Nobody works who is angry: as many as the city is unhappier than it's happy. */
const getRules = () => [
    new CitizensIdle_1.default('civ4-happiness:city/citizens-idle/angry', new Effect_1.default((city) => {
        const [happiness, unhappiness] = (0, reduceYields_1.reduceYields)(city.yields(), Yields_1.Happiness, Yields_1.Unhappiness);
        return unhappiness - happiness;
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=idle.js.map