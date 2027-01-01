"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const defines_1 = require("../../../tables/defines");
const inDisorder_1 = require("../../lib/inDisorder");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const unitTable_1 = require("../../../unit/unitTable");
const getRules = ({ cityBuilds, cityGrowth, rules, }) => [
    new Cost_1.default('civ4-city:city/cost/population-support-food', new Effect_1.default((city) => new Yields_1.PopulationSupportFood(cityGrowth.getByCity(city).size() *
        defines_1.defines.FOOD_CONSUMPTION_PER_POPULATION))),
    // Nobody in a city that does nothing starves, and nor does it grow: as food comes, it goes.
    new Cost_1.default('civ4-city:city/cost/disorder', new Priority_1.default(2500), new Effect_1.default((city, yields) => {
        const left = (0, reduceYields_1.reduceYield)(yields, Yields_1.Food);
        return left !== 0 && (0, inDisorder_1.inDisorder)(city, yields, { rules })
            ? [new Yields_1.Food(-left, 'disorder')]
            : [];
    })),
    // Settlers and Workers are fed while they're got ready: what food is left over goes into them, and the city doesn't grow.
    new Cost_1.default('civ4-city:city/cost/food-to-production', new Priorities_1.Low(), new Effect_1.default((city, yields) => {
        var _a, _b, _c;
        const item = (_b = (_a = cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item(), left = (0, reduceYields_1.reduceYield)(yields, Yields_1.Food);
        return item === undefined || !((_c = (0, unitTable_1.unitEntry)(item)) === null || _c === void 0 ? void 0 : _c.food) || left <= 0
            ? []
            : [new Yields_1.Food(-left, item.name), new Yields_1.Production(left, Yields_1.Food.name)];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map