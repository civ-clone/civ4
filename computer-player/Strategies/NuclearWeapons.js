"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _NuclearWeapons_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NuclearWeapons = void 0;
const Actions_1 = require("../../unit/Actions");
const NuclearAttack_1 = require("@civ-clone/base-unit-action-nuclear-attack/NuclearAttack");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const weapons_1 = require("../../nuclear/lib/weapons");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const nuclear_1 = require("../lib/nuclear");
/** Sends a nuclear weapon where it would do its player's enemies the most harm, or keeps it. */
class NuclearWeapons extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _NuclearWeapons_game.set(this, void 0);
        __classPrivateFieldSet(this, _NuclearWeapons_game, game, "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            !(0, isHuman_1.default)(action.player(), __classPrivateFieldGet(this, _NuclearWeapons_game, "f").clients) &&
            (0, weapons_1.blastOf)(action.value()) !== null);
    }
    attempt(action) {
        const unit = action.value(), target = (0, nuclear_1.targetFor)(unit, __classPrivateFieldGet(this, _NuclearWeapons_game, "f"));
        return ((target !== null && (0, giveOrder_1.default)(unit, target, NuclearAttack_1.default)) ||
            (0, giveOrder_1.default)(unit, unit.tile(), Actions_1.NoOrders));
    }
}
exports.NuclearWeapons = NuclearWeapons;
_NuclearWeapons_game = new WeakMap();
exports.default = NuclearWeapons;
//# sourceMappingURL=NuclearWeapons.js.map