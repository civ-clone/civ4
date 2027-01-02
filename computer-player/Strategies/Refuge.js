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
var _Refuge_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.callIn = exports.Refuge = exports.REFUGE_WITHIN = void 0;
const Actions_1 = require("../../unit/Actions");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Units_1 = require("../../unit/Units");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const guards_1 = require("../lib/guards");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** How far Workers go for a city to hide in: to one further off, they're as well staying where they are. */
exports.REFUGE_WITHIN = 4;
const needsRefuge = (unit, game) => unit instanceof Units_1.Workers && (0, guards_1.isDangerous)(unit.tile(), unit.player(), game);
/** Whoever can't fight leaves their work for the nearest city when an enemy comes, and waits there until they've gone. */
class Refuge extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Refuge_game.set(this, void 0);
        __classPrivateFieldSet(this, _Refuge_game, game, "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            !(0, isHuman_1.default)(action.player(), __classPrivateFieldGet(this, _Refuge_game, "f").clients) &&
            needsRefuge(action.value(), __classPrivateFieldGet(this, _Refuge_game, "f")));
    }
    attempt(action) {
        const unit = action.value(), here = unit.tile(), [refuge] = __classPrivateFieldGet(this, _Refuge_game, "f").cities
            .getByPlayer(unit.player())
            .map((city) => city.tile())
            .filter((tile) => tile.distanceFrom(here) <= exports.REFUGE_WITHIN)
            .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));
        return refuge === undefined
            ? false
            : refuge === here
                ? (0, giveOrder_1.default)(unit, here, Actions_1.NoOrders)
                : (0, giveOrder_1.default)(unit, refuge, refuge.isNeighbourOf(here) ? Actions_1.Move : Actions_1.GoTo);
    }
}
exports.Refuge = Refuge;
_Refuge_game = new WeakMap();
/** Calls any of `player`'s Workers away from a job that's become dangerous. */
const callIn = (player, game) => game.units
    .getByPlayer(player)
    .filter((unit) => unit.busy() !== null &&
    game.cities.getByTile(unit.tile()) === null &&
    needsRefuge(unit, game))
    .forEach((unit) => unit.activate());
exports.callIn = callIn;
exports.default = Refuge;
//# sourceMappingURL=Refuge.js.map