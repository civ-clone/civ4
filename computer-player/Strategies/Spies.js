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
var _Spies_blocked, _Spies_game, _Spies_marks;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Spies = void 0;
const Actions_1 = require("../../unit/Actions");
const spies_1 = require("../lib/spies");
const spies_2 = require("../../espionage/lib/spies");
const walking_1 = require("@civ-clone/base-strategy-great-person/Strategies/walking");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/**
 * What a computer player's spies do: each goes to a city of somebody there's enough to spend on, lies low there, and then
 *  does the best that can be paid for, no two against the same player while there's somebody else to. With nobody to
 *  spy on, they wait at home, where they catch others'.
 */
class Spies extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Spies_blocked.set(this, new walking_1.BlockedTargets());
        _Spies_game.set(this, void 0);
        /** Whom each was sent to spy on. */
        _Spies_marks.set(this, new WeakMap());
        __classPrivateFieldSet(this, _Spies_game, game, "f");
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            (0, spies_2.isSpy)(action.value()) &&
            !(0, isHuman_1.default)(action.player(), __classPrivateFieldGet(this, _Spies_game, "f").clients));
    }
    /** Has `spy` do the best there is to do here, if they've waited for it, or wait. */
    work(spy) {
        const on = (0, spies_1.placeOfWork)(spy, __classPrivateFieldGet(this, _Spies_game, "f")), best = (0, spies_1.isReady)(spy, __classPrivateFieldGet(this, _Spies_game, "f")) && (0, spies_2.offersFor)(spy, __classPrivateFieldGet(this, _Spies_game, "f")).length > 0
            ? (0, spies_1.bestMission)(spy, on, __classPrivateFieldGet(this, _Spies_game, "f"))
            : null;
        if (best === null) {
            return (0, giveOrder_1.default)(spy, spy.tile(), Actions_1.NoOrders);
        }
        (0, spies_2.carryOut)(spy, best.mission, best.target, __classPrivateFieldGet(this, _Spies_game, "f"));
        return true;
    }
    /** Who's worth it, for `spy`: whoever they were sent to before, and those fewest of the others are at. */
    marksFor(spy) {
        var _a;
        const last = (_a = __classPrivateFieldGet(this, _Spies_marks, "f").get(spy)) !== null && _a !== void 0 ? _a : null, others = [...__classPrivateFieldGet(this, _Spies_game, "f").units.getByPlayer(spy.player())]
            .filter((unit) => unit !== spy && !unit.destroyed() && (0, spies_2.isSpy)(unit))
            .map((unit) => __classPrivateFieldGet(this, _Spies_marks, "f").get(unit)), at = (mark) => mark === last ? -1 : others.filter((other) => other === mark).length;
        return (0, spies_1.marksOf)(spy.player(), __classPrivateFieldGet(this, _Spies_game, "f")).sort((one, other) => at(one) - at(other));
    }
    /** Has `spy` go to `city`. */
    send(spy, city) {
        const here = spy.tile(), there = city.tile(), isSent = (0, giveOrder_1.default)(spy, there, there.isNeighbourOf(here) ? Actions_1.Move : Actions_1.GoTo);
        __classPrivateFieldGet(this, _Spies_blocked, "f").note(spy, city, spy.tile() === here);
        return isSent;
    }
    /** The nearest of their own cities that `spy` can get back to, where they aren't in one. */
    wayHome(spy) {
        var _a;
        return ((_a = __classPrivateFieldGet(this, _Spies_game, "f").cities.getByTile(spy.tile())) === null || _a === void 0 ? void 0 : _a.player()) === spy.player()
            ? []
            : (0, spies_1.waysIn)(spy, spy.player(), __classPrivateFieldGet(this, _Spies_game, "f"));
    }
    attempt(action) {
        const spy = action.value(), here = spy.tile();
        if ((0, spies_1.placeOfWork)(spy, __classPrivateFieldGet(this, _Spies_game, "f")) !== null) {
            return this.work(spy);
        }
        const ways = [
            ...this.marksFor(spy).flatMap((mark) => (0, spies_1.waysIn)(spy, mark, __classPrivateFieldGet(this, _Spies_game, "f")).map((city) => [
                city,
                mark,
            ])),
            ...this.wayHome(spy).map((city) => [city, null]),
        ];
        return (ways
            .filter(([city]) => !__classPrivateFieldGet(this, _Spies_blocked, "f").dropped(spy, city))
            .slice(0, 1)
            .some(([city, mark]) => {
            if (mark === null) {
                __classPrivateFieldGet(this, _Spies_marks, "f").delete(spy);
            }
            else {
                __classPrivateFieldGet(this, _Spies_marks, "f").set(spy, mark);
            }
            return this.send(spy, city);
        }) || (0, giveOrder_1.default)(spy, here, Actions_1.NoOrders));
    }
}
exports.Spies = Spies;
_Spies_blocked = new WeakMap(), _Spies_game = new WeakMap(), _Spies_marks = new WeakMap();
exports.default = Spies;
//# sourceMappingURL=Spies.js.map