"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAvailableTradeRates = void 0;
const TradeRates_1 = require("./TradeRates");
/** What commerce can go to. The last of them takes what's left of it. */
const rates = [TradeRates_1.Research, TradeRates_1.Culture, TradeRates_1.Espionage, TradeRates_1.Tax];
const registerAvailableTradeRates = (availableTradeRateRegistry) => availableTradeRateRegistry.register(...rates.filter((rate) => !availableTradeRateRegistry.includes(rate)));
exports.registerAvailableTradeRates = registerAvailableTradeRates;
exports.default = exports.registerAvailableTradeRates;
//# sourceMappingURL=registerAvailableTradeRates.js.map