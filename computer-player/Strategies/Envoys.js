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
var _Envoys_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Envoys = void 0;
const Actions_1 = require("../../unit/Actions");
const missions_1 = require("../lib/missions");
const OpenBranch_1 = require("../../corporations/Actions/OpenBranch");
const SpreadReligion_1 = require("@civ-clone/core-religion/SpreadReligion");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** What a computer player's Missionaries and Executives do: each goes to the nearest city that could do with what they bring, and waits while there's none. */
class Envoys extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Envoys_game.set(this, void 0);
        __classPrivateFieldSet(this, _Envoys_game, game, "f");
    }
    handles(action) {
        if (!(0, isUnitAction_1.default)(action) || (0, isHuman_1.default)(action.player(), __classPrivateFieldGet(this, _Envoys_game, "f").clients)) {
            return false;
        }
        const entry = (0, unitTable_1.unitEntry)(action.value());
        return entry !== null && (0, missions_1.isEnvoy)(entry);
    }
    attempt(action) {
        const unit = action.value(), here = unit.tile();
        return ((0, missions_1.missionsFrom)(here, unit.player(), (0, unitTable_1.unitEntry)(unit), __classPrivateFieldGet(this, _Envoys_game, "f"))
            .map((city) => city.tile())
            .some((tile) => tile === here
            ? (0, giveOrder_1.default)(unit, here, SpreadReligion_1.default) ||
                (0, giveOrder_1.default)(unit, here, OpenBranch_1.OpenBranch)
            : (0, giveOrder_1.default)(unit, tile, tile.isNeighbourOf(here) ? Actions_1.Move : Actions_1.GoTo)) || (0, giveOrder_1.default)(unit, here, Actions_1.NoOrders));
    }
}
exports.Envoys = Envoys;
_Envoys_game = new WeakMap();
exports.default = Envoys;
//# sourceMappingURL=Envoys.js.map