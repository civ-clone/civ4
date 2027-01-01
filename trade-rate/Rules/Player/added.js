"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Added_1 = require("@civ-clone/core-player/Rules/Added");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TradeRates_1 = require("../../TradeRates");
const playerTradeRates_1 = require("@civ-clone/base-trade-rate/lib/playerTradeRates");
const getRules = ({ availableTradeRates, playerTradeRates, rules, }) => [
    new Added_1.default('civ4-trade-rate:player/added/rates', new Effect_1.default((player) => (0, playerTradeRates_1.default)(player, [new TradeRates_1.Research(100)], availableTradeRates, playerTradeRates, rules))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=added.js.map