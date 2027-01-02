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
var _Sieges_instances, _Sieges_game, _Sieges_takesOn, _Sieges_gathers, _Sieges_storms, _Sieges_assault, _Sieges_givesUp;
Object.defineProperty(exports, "__esModule", { value: true });
exports.callOut = exports.Sieges = exports.FAIR_CHANCE = exports.GOOD_CHANCE = void 0;
const Actions_1 = require("../../unit/Actions");
const sieges_1 = require("../lib/sieges");
const BombardCity_1 = require("../../unit/BombardCity");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const defence_1 = require("../../culture/lib/defence");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isComputer_1 = require("../../diplomacy/lib/isComputer");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** The chance at which a soldier takes on somebody it comes across, or the last who hold a city. */
exports.GOOD_CHANCE = 0.65;
/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;
/** And the chance at which one goes on with an assault that has begun. */
exports.FAIR_CHANCE = 0.3;
const isSiegeEngine = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit.constructor)) === null || _a === void 0 ? void 0 : _a.combatType) === 'Siege'; };
/** Attacks whoever's on `tile`, unless that would break a peace: a sneak attack is an attack too. */
const attack = (unit, tile) => !unit.actions(tile).some((action) => action instanceof Actions_1.SneakAttack) &&
    (0, giveOrder_1.default)(unit, tile, Actions_1.Attack);
/** Those beside `target` who can still fall on it this turn. */
const ready = (target, player, game) => (0, sieges_1.gatheredAround)(target, player, game).filter((unit) => unit.active() && unit.moves().value() > 0);
/** Goes on to `tile`, and waits there or wherever it gets to. */
const march = (unit, tile) => (unit.tile() !== tile &&
    (0, giveOrder_1.default)(unit, tile, tile.isNeighbourOf(unit.tile()) ? Actions_1.Move : Actions_1.GoTo)) ||
    (0, giveOrder_1.default)(unit, unit.tile(), Actions_1.NoOrders);
/**
 * How a computer player's soldiers take a city: they gather in the nearest of their own, and only once there are enough
 *  go for it, together, rather than each as it's trained and to no end.
 */
class Sieges extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Sieges_instances.add(this);
        _Sieges_game.set(this, void 0);
        __classPrivateFieldSet(this, _Sieges_game, game, "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            (0, sieges_1.isSoldier)(action.value(), __classPrivateFieldGet(this, _Sieges_game, "f")) &&
            (0, isComputer_1.default)(action.player(), __classPrivateFieldGet(this, _Sieges_game, "f")));
    }
    attempt(action) {
        const unit = action.value(), player = unit.player(), game = __classPrivateFieldGet(this, _Sieges_game, "f");
        if (!(0, sieges_1.canGo)(unit, game)) {
            return false;
        }
        const siege = (0, sieges_1.siegeOf)(player, game);
        // Nor is it for those on other land.
        if (siege === null ||
            !(0, sieges_1.walkableFrom)(siege.camp.tile(), game).has(unit.tile())) {
            return false;
        }
        return (__classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_takesOn).call(this, unit, player) ||
            (siege.outside === null
                ? __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_gathers).call(this, unit, siege, player)
                : __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_storms).call(this, unit, siege, player)));
    }
}
exports.Sieges = Sieges;
_Sieges_game = new WeakMap(), _Sieges_instances = new WeakSet(), _Sieges_takesOn = function _Sieges_takesOn(unit, player) {
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), [best] = unit
        .tile()
        .getNeighbours()
        .filter((tile) => game.cities.getByTile(tile) === null)
        .map((tile) => ({ tile, others: (0, sieges_1.foesOn)(tile, player, game) }))
        .filter(({ others }) => others.length > 0)
        .map(({ others, tile }) => ({
        tile,
        chance: (0, sieges_1.chanceAgainst)(unit, others, game),
    }))
        .filter(({ chance }) => chance >= exports.GOOD_CHANCE)
        .sort((a, b) => b.chance - a.chance);
    return best !== undefined && attack(unit, best.tile);
}, _Sieges_gathers = function _Sieges_gathers(unit, siege, player) {
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), camp = siege.camp.tile();
    if (unit.tile() === camp &&
        game.turn.value() >= siege.waits &&
        (0, sieges_1.isOpen)(siege, player, game) &&
        (0, sieges_1.areEnough)((0, sieges_1.gatheredOn)(camp, player, game), siege, player, game)) {
        const where = (0, sieges_1.outsideOf)(siege.target, camp, player, game);
        if (where !== null) {
            (0, sieges_1.setOut)(siege, where, game);
            return march(unit, where[0]);
        }
    }
    return march(unit, camp);
}, _Sieges_storms = function _Sieges_storms(unit, siege, player) {
    var _a;
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), { target } = siege, turn = game.turn.value(), others = (0, sieges_1.holding)(target.tile(), player, game);
    if (!(0, sieges_1.isOpen)(siege, player, game) ||
        (siege.stormed !== turn && (0, sieges_1.isOverlong)(siege, game))) {
        return __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_givesUp).call(this, unit, siege, player);
    }
    // Somebody has got there first.
    if ((0, sieges_1.holding)(siege.outside, player, game).length > 0) {
        [siege.outside, siege.way] = (_a = (0, sieges_1.outsideOf)(target, siege.camp.tile(), player, game)) !== null && _a !== void 0 ? _a : [null, siege.way];
    }
    const { outside } = siege;
    if (outside === null) {
        return __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_givesUp).call(this, unit, siege, player);
    }
    if (others.length === 0 &&
        target.tile().isNeighbourOf(unit.tile()) &&
        (0, giveOrder_1.default)(unit, target.tile(), Actions_1.CaptureCity)) {
        return true;
    }
    // Those in camp who weren't there as the rest left go after them only if they're still at it.
    if (!target.tile().isNeighbourOf(unit.tile())) {
        return march(unit, outside);
    }
    // Anywhere beside it will do, where the way to the rest is through the city.
    if (outside.isNeighbourOf(unit.tile()) && (0, giveOrder_1.default)(unit, outside, Actions_1.Move)) {
        return true;
    }
    (0, sieges_1.arrive)(siege, unit, game);
    // The walls come down first, while there's anybody behind them, and the wait for that doesn't count.
    if (others.length > 0 &&
        siege.stormed !== turn &&
        (0, defence_1.cityDefence)(target, true, game) > LOW_WALLS &&
        (0, giveOrder_1.default)(unit, target.tile(), BombardCity_1.BombardCity)) {
        siege.since = turn;
        return true;
    }
    const battering = turn - siege.arrived < sieges_1.BATTERING &&
        others.length > 0 &&
        (0, defence_1.cityDefence)(target, true, game) > LOW_WALLS &&
        (0, sieges_1.gatheredAround)(target, player, game).some((other) => { var _a, _b; return ((_b = (_a = (0, unitTable_1.unitEntry)(other)) === null || _a === void 0 ? void 0 : _a.bombardRate) !== null && _b !== void 0 ? _b : 0) > 0; });
    if (!battering &&
        siege.stormed !== turn &&
        (0, sieges_1.areEnough)(ready(target, player, game), siege, player, game, sieges_1.LINGER)) {
        siege.stormed = turn;
    }
    if (siege.stormed !== turn) {
        return (0, sieges_1.isForlorn)(siege, game)
            ? __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_givesUp).call(this, unit, siege, player)
            : (0, giveOrder_1.default)(unit, unit.tile(), Actions_1.NoOrders);
    }
    __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_assault).call(this, siege, player);
    return unit.destroyed() || !unit.active()
        ? true
        : (0, giveOrder_1.default)(unit, unit.tile(), Actions_1.NoOrders);
}, _Sieges_assault = function _Sieges_assault({ target }, player) {
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), tile = target.tile(), spent = new Set();
    for (;;) {
        const others = (0, sieges_1.holding)(tile, player, game), [next] = ready(target, player, game)
            .filter((unit) => !spent.has(unit))
            .map((unit) => ({
            unit,
            chance: (0, sieges_1.chanceAgainst)(unit, others, game),
            first: isSiegeEngine(unit) ? 1 : 0,
        }))
            .filter(({ chance, first }) => first === 1 || chance >= exports.FAIR_CHANCE)
            .sort((a, b) => b.first - a.first || b.chance - a.chance);
        if (next === undefined || target.player() === player) {
            return;
        }
        spent.add(next.unit);
        if (others.length > 0) {
            attack(next.unit, tile);
        }
        else {
            (0, giveOrder_1.default)(next.unit, tile, Actions_1.CaptureCity);
        }
    }
}, _Sieges_givesUp = function _Sieges_givesUp(unit, siege, player) {
    (0, sieges_1.giveUp)(siege, player, __classPrivateFieldGet(this, _Sieges_game, "f"));
    return march(unit, siege.camp.tile());
};
/** Calls those of `player`'s soldiers that are resting in its cities and can be spared to the siege there is, if there is one. */
const callOut = (player, game) => {
    if ((0, sieges_1.siegeOf)(player, game) === null) {
        return;
    }
    game.units
        .getByPlayer(player)
        .filter((unit) => {
        var _a;
        return unit.busy() !== null &&
            ((_a = game.cities.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) === player &&
            (0, sieges_1.canGo)(unit, game);
    })
        .forEach((unit) => unit.activate());
};
exports.callOut = callOut;
exports.default = Sieges;
//# sourceMappingURL=Sieges.js.map