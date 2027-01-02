"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spareShare = exports.costOf = exports.commerceOf = void 0;
const Yields_1 = require("../../world/Yields");
const costs_1 = require("../../treasury/lib/costs");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** What `player`'s cities make of commerce in a turn, before it's shared out. */
const commerceOf = (player, { cities }) => cities
    .getByPlayer(player)
    .reduce((total, city) => total + (0, reduceYields_1.reduceYield)(city.yields(), Yields_1.Trade), 0);
exports.commerceOf = commerceOf;
/** All `player` pays in a turn. */
const costOf = (player, game) => (0, costs_1.costsOf)(player, game).reduce((total, { value }) => total - value, 0);
exports.costOf = costOf;
/** What share of their commerce `player` has over once they've paid for everything: 0 for none, or less than enough. */
const spareShare = (player, game) => {
    const commerce = (0, exports.commerceOf)(player, game);
    return commerce <= 0 ? 0 : Math.max(0, 1 - (0, exports.costOf)(player, game) / commerce);
};
exports.spareShare = spareShare;
//# sourceMappingURL=means.js.map