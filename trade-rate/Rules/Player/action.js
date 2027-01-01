"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const adjustTradeRates_1 = require("@civ-clone/base-trade-rate/lib/adjustTradeRates");
const getRules = ({ playerTradeRates, }) => [
    new Action_1.default('civ4-trade-rate:player/action/adjust-trade-rates', new Effect_1.default((0, adjustTradeRates_1.adjustTradeRates)(playerTradeRates))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map