"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Espionage = exports.Culture = exports.Tax = exports.Research = void 0;
const Yields_1 = require("../city/Yields");
const TradeRate_1 = require("@civ-clone/core-trade-rate/TradeRate");
var Research_1 = require("@civ-clone/base-trade-rate-research/Research");
Object.defineProperty(exports, "Research", { enumerable: true, get: function () { return Research_1.Research; } });
var Tax_1 = require("@civ-clone/base-trade-rate-tax/Tax");
Object.defineProperty(exports, "Tax", { enumerable: true, get: function () { return Tax_1.Tax; } });
// A save names each of these by its `type`, as its yield has the name already.
class Culture extends TradeRate_1.default {
}
exports.Culture = Culture;
Culture.type = 'CultureTradeRate';
Culture.tradeYield = Yields_1.Culture;
class Espionage extends TradeRate_1.default {
}
exports.Espionage = Espionage;
Espionage.type = 'EspionageTradeRate';
Espionage.tradeYield = Yields_1.Espionage;
//# sourceMappingURL=TradeRates.js.map