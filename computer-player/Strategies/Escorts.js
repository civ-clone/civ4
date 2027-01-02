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
var _Escorts_game, _Escorts_settling;
Object.defineProperty(exports, "__esModule", { value: true });
exports.follow = exports.Escorts = void 0;
const Actions_1 = require("../../unit/Actions");
const guards_1 = require("../lib/guards");
const CitySite_1 = require("@civ-clone/base-strategy-ai/Rules/CitySite");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const sieges_1 = require("../lib/sieges");
const Settling_1 = require("../lib/Settling");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const isComputer = (player, { clients }) => !(0, isHuman_1.default)(player, clients) && !(0, isBarbarian_1.default)(player);
/**
 * How a computer player's Settlers get to where they're going with the beasts about: somebody waits with them in the city
 *  they come from, goes along a step behind, and stays to hold the city they found.
 */
class Escorts extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Escorts_game.set(this, void 0);
        _Escorts_settling.set(this, void 0);
        __classPrivateFieldSet(this, _Escorts_game, game, "f");
        __classPrivateFieldSet(this, _Escorts_settling, new Settling_1.default(game), "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            (0, guards_1.isGuard)(action.value()) &&
            isComputer(action.player(), __classPrivateFieldGet(this, _Escorts_game, "f")));
    }
    /** Has one who's needed to go with Settlers wait for them, rather than see to anything else. */
    attempt(action) {
        const unit = action.value(), player = unit.player(), tile = unit.tile(), city = __classPrivateFieldGet(this, _Escorts_game, "f").cities.getByTile(tile), others = (0, guards_1.guardsOn)(tile, player, __classPrivateFieldGet(this, _Escorts_game, "f")).filter((guard) => guard !== unit && !guard.active()).length;
        if (city === null
            ? others > 0 || !(0, guards_1.hasFounders)(tile, player, __classPrivateFieldGet(this, _Escorts_game, "f"))
            : others >= guards_1.GUARDS_TO_SETTLE ||
                !((0, guards_1.sendsFounders)(city, __classPrivateFieldGet(this, _Escorts_game, "f")) ||
                    __classPrivateFieldGet(this, _Escorts_settling, "f").wantsToSettle(city))) {
            return false;
        }
        // One of those who stay does, and the siege counts on the rest.
        if (city !== null && (0, sieges_1.isForSiege)(unit, __classPrivateFieldGet(this, _Escorts_game, "f"))) {
            return false;
        }
        // It keeps its moves, to go when they do (`follow`).
        unit.setActive(false);
        return true;
    }
}
exports.Escorts = Escorts;
_Escorts_game = new WeakMap(), _Escorts_settling = new WeakMap();
/** Whether `tile` is as good a site for `player`'s next city as any within two of it. */
const isBestNear = (tile, player, game) => {
    const worth = (site) => { var _a, _b; return (_b = (_a = (0, CitySite_1.citySiteWorth)(game.rules, player, site)) === null || _a === void 0 ? void 0 : _a.worth) !== null && _b !== void 0 ? _b : 0; }, here = worth(tile);
    return (here > 0 &&
        tile
            .getSurroundingArea(2)
            .entries()
            .every((near) => worth(near) <= here));
};
/** Sends one of the guards left where `founders` came from after them, unless they have one or that leaves a city with none. */
const follow = (founders, from, game) => {
    const player = founders.player(), to = founders.tile();
    if (!founders.hasTrait(FoundsCities_1.default) ||
        !isComputer(player, game) ||
        to.isWater() ||
        (0, guards_1.guardsOn)(to, player, game).length > 0) {
        return;
    }
    const guards = (0, guards_1.guardsOn)(from, player, game), [guard] = guards
        .filter((unit) => unit.moves().value() > 0)
        .sort((a, b) => b.defence().value() - a.defence().value());
    if (guard === undefined ||
        (game.cities.getByTile(from) !== null && guards.length < guards_1.GUARDS_TO_SETTLE)) {
        return;
    }
    guard.activate();
    // Settlers go further in a turn than most who'd go with them, and would otherwise be alone at the end of each. But not
    //  where they look to have been going, as with no moves left they'd not found a city until the next.
    if ((0, giveOrder_1.default)(guard, to, Actions_1.Move) &&
        guard.moves().value() <= 0 &&
        !isBestNear(to, player, game)) {
        (0, giveOrder_1.default)(founders, to, Actions_1.NoOrders);
    }
};
exports.follow = follow;
exports.default = Escorts;
//# sourceMappingURL=Escorts.js.map