"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stopTrading = exports.sharedBy = void 0;
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
const base_attitude_1 = require("@civ-clone/base-attitude");
/** What `player` and `other` have running between them. */
const sharedBy = (player, other, game) => game.extension(Agreement_1.agreements).getByPlayers(player, other);
exports.sharedBy = sharedBy;
/** `player` has nothing more to do with `other`, who'll remember it. */
const stopTrading = (player, other, game) => {
    (0, exports.sharedBy)(player, other, game).forEach((agreement) => (0, agreeing_1.breakOff)(game, agreement, player));
    (0, base_attitude_1.remember)(game, other, player, 'StoppedTrading', 1);
};
exports.stopTrading = stopTrading;
exports.default = exports.stopTrading;
//# sourceMappingURL=stopTrading.js.map