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
var _Sieges_instances, _Sieges_game, _Sieges_takesOn, _Sieges_gathers, _Sieges_storms, _Sieges_looks, _Sieges_batter, _Sieges_assault;
Object.defineProperty(exports, "__esModule", { value: true });
exports.callOut = exports.Sieges = exports.GOOD_CHANCE = void 0;
const Actions_1 = require("../../unit/Actions");
const sieges_1 = require("../lib/sieges");
const BombardCity_1 = require("../../unit/BombardCity");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const defence_1 = require("../../culture/lib/defence");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isComputer_1 = require("../../diplomacy/lib/isComputer");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** The chance at which a soldier takes on somebody it comes across. */
exports.GOOD_CHANCE = 0.65;
/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;
/** Attacks whoever's on `tile`, unless that would break a peace: a sneak attack is an attack too. */
const attack = (unit, tile) => !unit.actions(tile).some((action) => action instanceof Actions_1.SneakAttack) &&
    (0, giveOrder_1.default)(unit, tile, Actions_1.Attack);
/** Those beside `target` who can still fall on it this turn. */
const ready = (target, player, game) => (0, sieges_1.gatheredAround)(target, player, game).filter((unit) => unit.active() && unit.moves().value() > 0);
/** Whether `target`'s walls still add much to its defence. */
const hasWalls = (target, game) => (0, defence_1.cityDefence)(target, true, game) > LOW_WALLS;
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
    if (unit.tile() === camp && (0, sieges_1.canSetOut)(siege, player, game)) {
        const where = (0, sieges_1.outsideOf)(siege.target, camp, player, game);
        if (where !== null) {
            (0, sieges_1.setOut)(siege, where, player, game);
            return march(unit, where[0]);
        }
        // It's the same for all of them: they look again next turn.
        siege.waits = game.turn.value() + 1;
    }
    return march(unit, camp);
}, _Sieges_storms = function _Sieges_storms(unit, siege, player) {
    var _a;
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), { army, camp } = siege, tile = siege.target.tile(), isThere = (0, sieges_1.isBeside)(unit, siege.target, game);
    // One who was too hurt to go on is one of them again.
    if (isThere) {
        army.add(unit);
    }
    // Somebody has got there first.
    if (!(0, sieges_1.isFree)(siege.outside, player, game)) {
        [siege.outside, siege.way] = (_a = (0, sieges_1.outsideOf)(siege.target, camp.tile(), player, game)) !== null && _a !== void 0 ? _a : [null, siege.way];
    }
    const { outside } = siege;
    if (outside === null ||
        !(0, sieges_1.isOpen)(siege, player, game) ||
        (0, sieges_1.isHopeless)(siege, game)) {
        (0, sieges_1.giveUp)(siege, player, game);
        return march(unit, camp.tile());
    }
    if (!army.has(unit)) {
        const gathered = (0, sieges_1.gatheredOn)(camp.tile(), player, game);
        if (unit.tile() !== camp.tile() || gathered.length < sieges_1.FEWEST) {
            return march(unit, camp.tile());
        }
        gathered.forEach((other) => army.add(other));
        siege.expected = game.turn.value() + siege.way;
    }
    if (!isThere) {
        return march(unit, outside);
    }
    if ((0, sieges_1.holding)(tile, player, game).length === 0 &&
        (0, giveOrder_1.default)(unit, tile, Actions_1.CaptureCity)) {
        return true;
    }
    // Anywhere beside it will do, where the way to the rest is through the city.
    if (outside.isNeighbourOf(unit.tile()) && (0, giveOrder_1.default)(unit, outside, Actions_1.Move)) {
        return true;
    }
    __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_looks).call(this, siege, player);
    return unit.destroyed() || !unit.active()
        ? true
        : (0, giveOrder_1.default)(unit, unit.tile(), Actions_1.NoOrders);
}, _Sieges_looks = function _Sieges_looks(siege, player) {
    var _a;
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), turn = game.turn.value(), { target } = siege;
    if (siege.looked === turn) {
        return;
    }
    siege.looked = turn;
    (_a = siege.arrived) !== null && _a !== void 0 ? _a : (siege.arrived = turn);
    if (siege.open === null) {
        __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_batter).call(this, target, player);
        if ((0, sieges_1.isReady)(siege, !hasWalls(target, game), game)) {
            siege.open = turn;
        }
    }
    // While what brings them down is at it, or still on its way, nobody falls on them.
    if (siege.open === null && hasWalls(target, game)) {
        if ([...siege.army].some((unit) => !unit.destroyed() && (0, sieges_1.isBattery)(unit))) {
            return;
        }
    }
    if ((0, sieges_1.areEnough)(ready(target, player, game), siege, player, game, siege.open !== null && turn - siege.open >= sieges_1.LINGER) &&
        __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_assault).call(this, siege, player)) {
        siege.stormed = turn;
        return;
    }
    // They're mended meanwhile.
    __classPrivateFieldGet(this, _Sieges_instances, "m", _Sieges_batter).call(this, target, player);
}, _Sieges_batter = function _Sieges_batter(target, player) {
    const game = __classPrivateFieldGet(this, _Sieges_game, "f");
    ready(target, player, game)
        .filter(sieges_1.isBattery)
        .forEach((unit) => {
        if (hasWalls(target, game) &&
            (0, sieges_1.holding)(target.tile(), player, game).length > 0) {
            (0, giveOrder_1.default)(unit, target.tile(), BombardCity_1.BombardCity);
        }
    });
}, _Sieges_assault = function _Sieges_assault({ target }, player) {
    const game = __classPrivateFieldGet(this, _Sieges_game, "f"), tile = target.tile(), spent = new Set();
    for (;;) {
        const others = (0, sieges_1.holding)(tile, player, game), [next] = ready(target, player, game)
            .filter((unit) => !spent.has(unit))
            .map((unit) => ({
            unit,
            chance: (0, sieges_1.chanceAgainst)(unit, others, game),
            first: (0, sieges_1.isSiegeEngine)(unit) ? 1 : 0,
        }))
            .filter(({ chance, first }) => first === 1 || chance >= sieges_1.FAIR_CHANCE)
            .sort((a, b) => b.first - a.first || b.chance - a.chance);
        if (next === undefined || target.player() === player) {
            return spent.size > 0;
        }
        spent.add(next.unit);
        if (others.length > 0) {
            attack(next.unit, tile);
        }
        else {
            (0, giveOrder_1.default)(next.unit, tile, Actions_1.CaptureCity);
        }
    }
};
/** Calls those of `player`'s soldiers that are resting in its cities and can be spared to the siege there is, if there is one. */
const callOut = (player, game) => {
    const siege = (0, sieges_1.siegeOf)(player, game);
    if (siege === null) {
        return;
    }
    const walks = (0, sieges_1.walkableFrom)(siege.camp.tile(), game);
    game.units
        .getByPlayer(player)
        .filter((unit) => {
        var _a;
        return unit.busy() !== null &&
            ((_a = game.cities.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) === player &&
            walks.has(unit.tile()) &&
            (0, sieges_1.canGo)(unit, game);
    })
        .forEach((unit) => unit.activate());
};
exports.callOut = callOut;
exports.default = Sieges;
//# sourceMappingURL=Sieges.js.map