"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.yieldsOf = exports.yieldTypes = void 0;
const Yields_1 = require("../Yields");
/** What each thing the tables have a city make is here: first what its tiles make, then what its commerce goes to. */
exports.yieldTypes = {
    food: Yields_1.Food,
    production: Yields_1.Production,
    commerce: Yields_1.Trade,
    gold: Yields_1.Gold,
    research: Yields_1.Research,
    culture: Yields_1.Culture,
    espionage: Yields_1.Espionage,
};
/** One yield of each thing in `amounts`, for `provider`. */
const yieldsOf = (amounts, provider) => Object.entries(amounts !== null && amounts !== void 0 ? amounts : {})
    .filter(([, amount]) => amount !== 0)
    .map(([kind, amount]) => new exports.yieldTypes[kind](amount, provider));
exports.yieldsOf = yieldsOf;
//# sourceMappingURL=yieldTypes.js.map