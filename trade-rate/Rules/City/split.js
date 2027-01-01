"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const inDisorder_1 = require("../../../city/lib/inDisorder");
const splitTrade_1 = require("@civ-clone/base-trade-rate/lib/splitTrade");
/**
 * A city's commerce, shared out by its player's rates to a hundredth, the gold being what's left. A modifier, not a
 *  `Yield` rule, as what adds to the commerce itself comes before it.
 */
const getRules = (game) => {
    const split = (0, splitTrade_1.splitTrade)(Yields_1.Trade, Math.floor, game.availableTradeRates, game.playerTradeRates, {
        share: (total, percent) => Math.floor(total * percent) / 100,
        lastTakesRemainder: true,
    });
    return [
        new YieldModifier_1.default('civ4-trade-rate:city/yield-modifier/split', new Effect_1.default((city, yields) => {
            if ((0, inDisorder_1.inDisorder)(city, yields, game)) {
                return [];
            }
            const shares = split(city, yields);
            // What the subtraction left isn't quite a hundredth.
            shares.forEach((share) => share.set(Math.round(share.value() * 100) / 100, share.values()[0][1]));
            return shares;
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=split.js.map