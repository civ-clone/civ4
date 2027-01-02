"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.goldFor = exports.countTrade = void 0;
const attitude_1 = require("./attitude");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const hasMet_1 = require("./hasMet");
const base_attitude_1 = require("@civ-clone/base-attitude");
const leaders_1 = require("./leaders");
/**
 * `to` has had something of `from` that's worth `worth` gold to them, for something back or as a gift (`isGift`), which
 *  they remember. So do the leaders who like `to` least of anybody.
 */
const countTrade = (from, to, worth, isGift, game) => {
    const value = Math.floor(worth);
    if (value <= 0) {
        return;
    }
    (0, base_attitude_1.remember)(game, to, from, isGift ? attitude_1.TRADE.given : attitude_1.TRADE.traded, value);
    (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
        .filter((leader) => leader !== from &&
        leader !== to &&
        !(0, isHuman_1.default)(leader, game.clients) &&
        (0, hasMet_1.hasMet)(leader, to, game) &&
        // Asked first, as who they like least takes asking about everybody.
        !(0, attitude_1.feelsAtLeast)(leader, to, 'Cautious', game) &&
        (0, attitude_1.worstEnemyOf)(leader, game) === to)
        .forEach((leader) => (0, base_attitude_1.remember)(game, leader, from, isGift ? attitude_1.TRADE.givenToEnemy : attitude_1.TRADE.tradedToEnemy, value));
};
exports.countTrade = countTrade;
/**
 * The most gold `leader` has for `other` in all its deals with them: more, the more people it has and the longer it has
 *  known them, as far as its own numbers let it, and less what they've had of it already. The original also keeps back what
 *  it's about to lose, if it's losing any.
 */
const goldFor = (leader, other, game) => {
    var _a;
    const people = game.cities
        .getByPlayer(leader)
        .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);
    return Math.max(0, Math.floor((people *
        ((0, hasMet_1.turnsSinceMet)(leader, other, game) + 10) *
        ((_a = (0, leaders_1.temperOf)(leader).maxGoldTradePercent) !== null && _a !== void 0 ? _a : 0)) /
        100) - (0, base_attitude_1.remembered)(game, leader, other, attitude_1.TRADE.goldGiven));
};
exports.goldFor = goldFor;
exports.default = exports.countTrade;
//# sourceMappingURL=tradeValue.js.map