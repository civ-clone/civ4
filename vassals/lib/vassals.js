"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sharedWithMaster = exports.areOneSide = exports.sideOf = exports.servesGladly = exports.isVassal = exports.vassalsOf = exports.masterOf = void 0;
const Vassalage_1 = require("../Vassalage");
/** Whoever `player` serves, if anybody. */
const masterOf = (player, game) => { var _a, _b; return (_b = (_a = game.extension(Vassalage_1.vassalages).getByVassal(player)) === null || _a === void 0 ? void 0 : _a.master()) !== null && _b !== void 0 ? _b : null; };
exports.masterOf = masterOf;
/** Everybody who serves `player`. */
const vassalsOf = (player, game) => game
    .extension(Vassalage_1.vassalages)
    .getByMaster(player)
    .map((vassalage) => vassalage.vassal());
exports.vassalsOf = vassalsOf;
const isVassal = (player, game) => (0, exports.masterOf)(player, game) !== null;
exports.isVassal = isVassal;
/** Whether `player` serves somebody of their own accord, and so thinks the world of them. */
const servesGladly = (player, master, game) => {
    const vassalage = game.extension(Vassalage_1.vassalages).getByVassal(player);
    return (vassalage === null || vassalage === void 0 ? void 0 : vassalage.master()) === master && !vassalage.surrendered();
};
exports.servesGladly = servesGladly;
/** Everybody who goes to war when `player` does: whoever's at the head of it, first, and all who serve them. */
const sideOf = (player, game) => {
    var _a;
    const head = (_a = (0, exports.masterOf)(player, game)) !== null && _a !== void 0 ? _a : player;
    return [head, ...(0, exports.vassalsOf)(head, game)];
};
exports.sideOf = sideOf;
/** Whether one of them serves the other, or both the same. */
const areOneSide = (player, other, game) => player !== other && (0, exports.sideOf)(player, game).includes(other);
exports.areOneSide = areOneSide;
/** What counts as `player`'s of `amount`, which each has so much of: half of a vassal's own is their master's. */
const sharedWithMaster = (player, amount, game) => (0, exports.isVassal)(player, game)
    ? Math.floor(amount(player) / 2)
    : (0, exports.vassalsOf)(player, game).reduce((total, vassal) => total + Math.floor(amount(vassal) / 2), amount(player));
exports.sharedWithMaster = sharedWithMaster;
//# sourceMappingURL=vassals.js.map