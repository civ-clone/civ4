"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.countTrade = void 0;
const attitude_1 = require("./attitude");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const base_attitude_1 = require("@civ-clone/base-attitude");
/**
 * `to` has had something of `from` that's worth `worth` to them, for something back or as a gift (`isGift`), which they
 *  remember. So do the leaders who like `to` least of anybody.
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
        (0, attitude_1.worstEnemyOf)(leader, game) === to)
        .forEach((leader) => (0, base_attitude_1.remember)(game, leader, from, isGift ? attitude_1.TRADE.givenToEnemy : attitude_1.TRADE.tradedToEnemy, value));
};
exports.countTrade = countTrade;
exports.default = exports.countTrade;
//# sourceMappingURL=tradeValue.js.map