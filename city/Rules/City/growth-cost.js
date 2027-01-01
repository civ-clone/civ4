"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.foodToGrow = void 0;
const Cost_1 = require("@civ-clone/core-city-growth/Rules/Cost");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const computersPay_1 = require("../../../difficulty/computersPay");
const defines_1 = require("../../../tables/defines");
/** The food a city of `size` stores before it grows. */
const foodToGrow = (size) => defines_1.defines.BASE_CITY_GROWTH_THRESHOLD + defines_1.defines.CITY_GROWTH_MULTIPLIER * size;
exports.foodToGrow = foodToGrow;
const getRules = (game) => [
    new Cost_1.default('civ4-city:city/growth-cost', new Effect_1.default((cityGrowth) => (0, computersPay_1.computersPay)(cityGrowth.city().player(), (0, exports.foodToGrow)(cityGrowth.size()), ({ aiGrowthPercent }) => aiGrowthPercent, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=growth-cost.js.map