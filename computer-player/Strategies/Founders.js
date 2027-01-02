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
var _Founders_blocked, _Founders_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Founders = exports.WORTH_ONE = void 0;
const Actions_1 = require("../../unit/Actions");
const ConstructBuilding_1 = require("../../great-people/Actions/ConstructBuilding");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const walking_1 = require("@civ-clone/base-strategy-great-person/Strategies/walking");
const branches_1 = require("../lib/branches");
const construct_1 = require("../../great-people/lib/construct");
const religions_1 = require("../../religion/lib/religions");
const corporationTable_1 = require("../../corporations/corporationTable");
const giveOrder_1 = require("@civ-clone/base-strategy-ai/lib/Unit/giveOrder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const buildingTable_1 = require("../../buildings/buildingTable");
const religionTable_1 = require("../../religion/religionTable");
const unitTable_1 = require("../../unit/unitTable");
/** What a shrine or a headquarters has to bring in a turn to be worth a great person, in about as much as a gold is worth. */
exports.WORTH_ONE = 5;
/**
 * A computer player has a great person put up a shrine for a religion that's in cities enough, or a corporation's
 *  headquarters once its branches would do well, and has them go to where it's to stand. What else they could put up, they
 *  don't.
 */
class Founders extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Founders_blocked.set(this, new walking_1.BlockedTargets());
        _Founders_game.set(this, void 0);
        __classPrivateFieldSet(this, _Founders_game, game, "f");
    }
    /** What `building` would bring in a turn, were it in `city`, or nothing for what this has no say in. */
    worthOf(building, city) {
        const { foundsCorporation, globalReligionCommerce } = (0, buildingTable_1.knownBuilding)(building).entry;
        return globalReligionCommerce !== undefined
            ? (0, religions_1.citiesWith)((0, religionTable_1.religionCalled)(globalReligionCommerce), __classPrivateFieldGet(this, _Founders_game, "f"))
            : foundsCorporation !== undefined
                ? __classPrivateFieldGet(this, _Founders_game, "f").cities
                    .getByPlayer(city.player())
                    .reduce((total, other) => total +
                    Math.max(0, (0, branches_1.branchGain)(city.player(), other, (0, corporationTable_1.corporationCalled)(foundsCorporation), __classPrivateFieldGet(this, _Founders_game, "f"), true)), 0)
                : 0;
    }
    /** The best of them all for `unit` to see to, and where it's as good in several places, the nearest. */
    bestFor(unit) {
        var _a;
        const land = __classPrivateFieldGet(this, _Founders_game, "f").landMasses.getByTile(unit.tile());
        return ((_a = __classPrivateFieldGet(this, _Founders_game, "f").cities
            .getByPlayer(unit.player())
            .filter((city) => __classPrivateFieldGet(this, _Founders_game, "f").landMasses.getByTile(city.tile()) === land &&
            !__classPrivateFieldGet(this, _Founders_blocked, "f").dropped(unit, city))
            .flatMap((city) => (0, construct_1.buildable)(unit, city, __classPrivateFieldGet(this, _Founders_game, "f")).map((building) => ({
            building,
            city,
            worth: this.worthOf(building, city),
        })))
            .filter(({ worth }) => worth >= exports.WORTH_ONE)
            .sort((one, other) => other.worth - one.worth ||
            one.city.tile().distanceFrom(unit.tile()) -
                other.city.tile().distanceFrom(unit.tile()))[0]) !== null && _a !== void 0 ? _a : null);
    }
    /** Whether `unit` is a computer player's with something to put up, there or on the way: so nothing else is to use it. */
    wants(unit) {
        var _a;
        return (!unit.destroyed() &&
            !(0, isHuman_1.default)(unit.player(), __classPrivateFieldGet(this, _Founders_game, "f").clients) &&
            ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.buildings) !== undefined &&
            this.bestFor(unit) !== null);
    }
    handles(action) {
        return (0, isUnitAction_1.default)(action) && this.wants(action.value());
    }
    attempt(action) {
        var _a;
        const unit = action.value(), here = unit.tile(), best = this.bestFor(unit);
        if (best === null) {
            return false;
        }
        const there = best.city.tile();
        if (there !== here) {
            const isSent = (0, giveOrder_1.default)(unit, there, there.isNeighbourOf(here) ? Actions_1.Move : Actions_1.GoTo);
            __classPrivateFieldGet(this, _Founders_blocked, "f").note(unit, best.city, unit.tile() === here);
            return isSent;
        }
        (_a = unit
            .actions()
            .find((each) => each instanceof ConstructBuilding_1.ConstructBuilding)) === null || _a === void 0 ? void 0 : _a.perform(best.building);
        return unit.destroyed();
    }
}
exports.Founders = Founders;
_Founders_blocked = new WeakMap(), _Founders_game = new WeakMap();
exports.default = Founders;
//# sourceMappingURL=Founders.js.map