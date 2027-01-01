"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ExcessRate_1 = require("@civ-clone/core-trade-rate/Rules/ExcessRate");
const TradeRates_1 = require("../../TradeRates");
/** What a rate may no longer have goes to gold. */
const getRules = () => [
    new ExcessRate_1.default('civ4-trade-rate:player/excess-rate', new Effect_1.default(() => [TradeRates_1.Tax])),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=excess-rate.js.map