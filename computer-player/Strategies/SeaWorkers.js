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
var _SeaWorkers_game, _SeaWorkers_work;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeaWorkers = void 0;
const Actions_1 = require("../../unit/Actions");
const SeaWork_1 = require("../lib/SeaWork");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Units_1 = require("../../unit/Units");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** What a computer player's Work Boats do: each goes to the nearest of its cities' waters with something in them, and stays for good. */
class SeaWorkers extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _SeaWorkers_game.set(this, void 0);
        _SeaWorkers_work.set(this, void 0);
        __classPrivateFieldSet(this, _SeaWorkers_game, game, "f");
        __classPrivateFieldSet(this, _SeaWorkers_work, new SeaWork_1.default(game), "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            action.value() instanceof Units_1.WorkBoat &&
            !(0, isHuman_1.default)(action.player(), __classPrivateFieldGet(this, _SeaWorkers_game, "f").clients));
    }
    attempt(action) {
        const boat = action.value(), here = boat.tile();
        return (__classPrivateFieldGet(this, _SeaWorkers_work, "f")
            .sites(boat.player())
            .sort(({ tile }, { tile: other }) => tile.distanceFrom(here) - other.distanceFrom(here))
            .some(({ job, tile }) => tile === here
            ? (0, giveOrder_1.default)(boat, here, job)
            : (0, giveOrder_1.default)(boat, tile, tile.isNeighbourOf(here) ? Actions_1.Move : Actions_1.GoTo)) || (0, giveOrder_1.default)(boat, here, Actions_1.NoOrders));
    }
}
exports.SeaWorkers = SeaWorkers;
_SeaWorkers_game = new WeakMap(), _SeaWorkers_work = new WeakMap();
exports.default = SeaWorkers;
//# sourceMappingURL=SeaWorkers.js.map