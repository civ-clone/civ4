"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.TRADE_ROUTE = void 0;
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const routes_1 = require("../../lib/routes");
/** What a city's commerce from its trade with others is called among its yields. */
exports.TRADE_ROUTE = 'trade-route';
const getRules = (game) => [
    new Yield_1.default('civ4-trade:city/yield/routes', new Effect_1.default((city) => (0, routes_1.routesOf)(city, game).map(({ city: other, commerce }) => new Yields_1.Trade(commerce, `${exports.TRADE_ROUTE}: ${other.id()}`)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map