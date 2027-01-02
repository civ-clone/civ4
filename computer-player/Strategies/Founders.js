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
var _Founders_blocked, _Founders_found, _Founders_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Founders = exports.WORTH_ONE = void 0;
const BeforeTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn");
const ConstructBuilding_1 = require("../../great-people/Actions/ConstructBuilding");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const walking_1 = require("@civ-clone/base-strategy-great-person/Strategies/walking");
const branches_1 = require("../lib/branches");
const construct_1 = require("../../great-people/lib/construct");
const religions_1 = require("../../religion/lib/religions");
const corporationTable_1 = require("../../corporations/corporationTable");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const buildingTable_1 = require("../../buildings/buildingTable");
const religionTable_1 = require("../../religion/religionTable");
const unitTable_1 = require("../../unit/unitTable");
/** What a shrine or a headquarters has to bring in a turn to be worth a great person, in about as much as a gold is worth. */
exports.WORTH_ONE = 5;
/**
 * As its turn begins, before anything else is asked of them, a computer player has a great person put up a shrine for a
 *  religion that's in cities enough, or a corporation's headquarters once its branches would do well, and has them walk to
 *  where it's to stand. What else they could put up, they don't. One held up for too long on the way gives it up.
 */
class Founders extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        _Founders_blocked.set(this, new walking_1.BlockedTargets());
        _Founders_found.set(this, new WeakMap());
        _Founders_game.set(this, void 0);
        __classPrivateFieldSet(this, _Founders_game, game, "f");
    }
    /**
     * What `building` would bring in `player` a turn, by the city it'd stand in, or nothing for what this has no say in: a
     *  corporation opens where it's founded, whether or not it does well there.
     */
    worthOf(building, player) {
        const { foundsCorporation, globalReligionCommerce } = (0, buildingTable_1.knownBuilding)(building).entry;
        if (globalReligionCommerce !== undefined) {
            const worth = (0, religions_1.citiesWith)((0, religionTable_1.religionCalled)(globalReligionCommerce), __classPrivateFieldGet(this, _Founders_game, "f"));
            return () => worth;
        }
        if (foundsCorporation === undefined) {
            return () => 0;
        }
        const corporation = (0, corporationTable_1.corporationCalled)(foundsCorporation), gains = new Map(__classPrivateFieldGet(this, _Founders_game, "f").cities
            .getByPlayer(player)
            .map((city) => [
            city,
            (0, branches_1.branchGain)(player, city, corporation, __classPrivateFieldGet(this, _Founders_game, "f"), true),
        ])), total = [...gains.values()].reduce((sum, gain) => sum + Math.max(0, gain), 0);
        return (city) => total + Math.min(0, gains.get(city));
    }
    /** The best of them all for `unit` to see to, and where it's as good in several places, the one they were on their way to, or else the nearest. */
    bestFor(unit) {
        var _a, _b, _c;
        const player = unit.player(), worths = new Map(), last = (_b = (_a = __classPrivateFieldGet(this, _Founders_found, "f").get(unit)) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.city, distanceTo = ({ city }) => city.tile().distanceFrom(unit.tile());
        return ((_c = __classPrivateFieldGet(this, _Founders_game, "f").cities
            .getByPlayer(player)
            .filter((city) => (0, walking_1.canReach)(unit, city.tile(), __classPrivateFieldGet(this, _Founders_game, "f")))
            .flatMap((city) => (0, construct_1.buildable)(unit, city, __classPrivateFieldGet(this, _Founders_game, "f")).map((building) => {
            var _a;
            const worth = (_a = worths.get(building)) !== null && _a !== void 0 ? _a : this.worthOf(building, player);
            worths.set(building, worth);
            return { building, city, worth: worth(city) };
        }))
            .filter(({ building, worth }) => worth >= exports.WORTH_ONE && !__classPrivateFieldGet(this, _Founders_blocked, "f").dropped(unit, building))
            .sort((one, other) => other.worth - one.worth ||
            Number(other.city === last) - Number(one.city === last) ||
            distanceTo(one) - distanceTo(other))[0]) !== null && _c !== void 0 ? _c : null);
    }
    /** The same, worked out once a turn, and again once it can't be done any more. */
    targetFor(unit) {
        var _a;
        const turn = __classPrivateFieldGet(this, _Founders_game, "f").turn.value(), [when, known] = (_a = __classPrivateFieldGet(this, _Founders_found, "f").get(unit)) !== null && _a !== void 0 ? _a : [null, null];
        if (when === turn &&
            (known === null ||
                (!known.city.destroyed() &&
                    known.city.player() === unit.player() &&
                    !__classPrivateFieldGet(this, _Founders_blocked, "f").dropped(unit, known.building) &&
                    (0, construct_1.buildable)(unit, known.city, __classPrivateFieldGet(this, _Founders_game, "f")).includes(known.building)))) {
            return known;
        }
        const best = this.bestFor(unit);
        __classPrivateFieldGet(this, _Founders_found, "f").set(unit, [turn, best]);
        return best;
    }
    /** Whether `unit` is a computer player's with something to put up, there or on the way: so nothing else is to use it. */
    wants(unit) {
        var _a;
        return (!unit.destroyed() &&
            ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.buildings) !== undefined &&
            !(0, isHuman_1.default)(unit.player(), __classPrivateFieldGet(this, _Founders_game, "f").clients) &&
            this.targetFor(unit) !== null);
    }
    handles(action) {
        return action instanceof BeforeTurn_1.default;
    }
    /** Has `unit` see to what's best, or go there, and wait there for the rest of the turn. Says whether anything came of it. */
    send(unit) {
        var _a;
        // Somebody else may just have seen to it.
        const target = this.targetFor(unit);
        if (target === null) {
            return false;
        }
        const { building, city } = target, hasMoved = (0, walking_1.walkTowards)(unit, city.tile(), __classPrivateFieldGet(this, _Founders_game, "f")), isThere = unit.tile() === city.tile();
        if (__classPrivateFieldGet(this, _Founders_blocked, "f").note(unit, building, !hasMoved && !isThere)) {
            return hasMoved;
        }
        if (isThere) {
            (_a = unit
                .actions()
                .find((each) => each instanceof ConstructBuilding_1.ConstructBuilding)) === null || _a === void 0 ? void 0 : _a.perform(building);
        }
        return unit.destroyed() || (0, walking_1.standDown)(unit, __classPrivateFieldGet(this, _Founders_game, "f")) || hasMoved;
    }
    attempt(action) {
        return (this.handles(action) &&
            [...__classPrivateFieldGet(this, _Founders_game, "f").units.getByPlayer(action.player())]
                .filter((unit) => this.wants(unit))
                .map((unit) => this.send(unit))
                .includes(true));
    }
}
exports.Founders = Founders;
_Founders_blocked = new WeakMap(), _Founders_found = new WeakMap(), _Founders_game = new WeakMap();
exports.default = Founders;
//# sourceMappingURL=Founders.js.map