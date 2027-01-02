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
var _LandWork_best, _LandWork_game, _LandWork_land;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LandWork = exports.weightsOf = exports.WORTH_CHANGING = exports.UNWORKED = exports.RESOURCE = void 0;
const civics_1 = require("../../civics/lib/civics");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Yields_1 = require("../../world/Yields");
const improvementTable_1 = require("../../improvements/improvementTable");
const workerJobs_1 = require("../../unit/workerJobs");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const CityLand_1 = require("@civ-clone/base-strategy-terrain-work/lib/CityLand");
const Units_1 = require("../../unit/Units");
const CanImprove_1 = require("@civ-clone/base-unit-action-rules/lib/CanImprove");
const canHave_1 = require("../../improvements/lib/canHave");
const yield_1 = require("../../improvements/Rules/Tile/yield");
const guards_1 = require("./guards");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const TerrainWorkSite_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite");
const work_1 = require("../../unit/lib/work");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const room_1 = require("./room");
/** What joining a resource to the cities is worth, by an improvement that makes it of use or a road to it. */
exports.RESOURCE = 6;
/** What improving a tile no citizen works yet is worth, against one that is worked. */
exports.UNWORKED = 0.5;
/** How much more one improvement has to be worth than another for it to take its place. */
exports.WORTH_CHANGING = 3;
/** How much of a job a worker does in a turn. */
const WORK_A_TURN = 100;
/** What `city` is short of: food while it has room to grow and hardly does, and production while it hardly builds. */
const weightsOf = (city) => {
    const yields = city.yields(), food = (0, reduceYields_1.reduceYield)(yields, Yields_1.Food), production = (0, reduceYields_1.reduceYield)(yields, Yields_1.Production), room = (0, room_1.roomFor)(yields);
    return {
        food: room <= 0 ? 0.5 : food < 2 ? 3 : food < 4 ? 2 : 1,
        production: production < 5 ? 2.5 : 1.75,
        commerce: 1.25,
    };
};
exports.weightsOf = weightsOf;
const worthOf = (made, weights) => Object.keys(weights).reduce((total, kind) => { var _a; return total + ((_a = made[kind]) !== null && _a !== void 0 ? _a : 0) * weights[kind]; }, 0);
const jobFor = new Map(improvementTable_1.improvementTable.flatMap((known) => {
    const job = workerJobs_1.workerJobs.find(({ improvement }) => improvement === known.improvement);
    return job === undefined ? [] : [[known, job]];
}));
/** What the shared computer players call a worker's action, and the job it does. */
const called = (name) => name.replace(/^./, (first) => first.toLowerCase());
/** The land work worth doing, for one game. */
class LandWork {
    constructor(game) {
        _LandWork_best.set(this, new Map());
        _LandWork_game.set(this, void 0);
        _LandWork_land.set(this, void 0);
        __classPrivateFieldSet(this, _LandWork_game, game, "f");
        __classPrivateFieldSet(this, _LandWork_land, new CityLand_1.default(game, exports.weightsOf, (unit) => unit instanceof Units_1.Workers, (tile, player) => this.best(tile, player) !== null), "f");
    }
    /** What `tile` is worth to somebody with `known` on it, over what it makes as nature left it. */
    worthWith(tile, player, known, weights) {
        var _a, _b;
        const resource = (_a = (0, resourceOn_1.resourceKnownTo)(tile, player, __classPrivateFieldGet(this, _LandWork_game, "f"))) === null || _a === void 0 ? void 0 : _a.entry.key, 
        // A Cottage is worth what it will be before long.
        grown = (0, improvementTable_1.grownUp)(known), now = worthOf((0, yield_1.improvementAdds)(__classPrivateFieldGet(this, _LandWork_game, "f"), tile, known, player), weights), later = worthOf((0, yield_1.improvementAdds)(__classPrivateFieldGet(this, _LandWork_game, "f"), tile, grown, player), weights);
        return ((now + later) / 2 +
            (((_b = known.entry.bonusTypeStructs) === null || _b === void 0 ? void 0 : _b.some(({ bonusTrade, bonusType }) => bonusTrade && bonusType === resource))
                ? exports.RESOURCE
                : 0));
    }
    /** What of `tile` goes when `job` is done there: what its trees gave. */
    clears(tile, { build }, weights) {
        var _a, _b;
        const growing = (0, canHave_1.growingOn)(__classPrivateFieldGet(this, _LandWork_game, "f"), tile);
        return growing !== null &&
            ((_a = build.featureStructs) === null || _a === void 0 ? void 0 : _a.some(({ featureType, remove }) => remove && featureType === growing.key))
            ? worthOf((_b = growing.yieldChanges) !== null && _b !== void 0 ? _b : {}, weights)
            : 0;
    }
    /**
     * The improvement most worth having on `tile`, of those `player` could begin there, and how much better that is. Each of
     *  their Workers looks over all of their land, so it's worked out once a turn for each tile, and again as what's on
     *  it, whose it is, or their advances or civics change. Water that reaches it waits until the next turn.
     */
    best(tile, player) {
        var _a, _b;
        const found = __classPrivateFieldGet(this, _LandWork_land, "f").cityFor(tile, player);
        if (found === null) {
            return null;
        }
        const [city, worked] = found, when = [
            __classPrivateFieldGet(this, _LandWork_game, "f").turn.value(),
            player.id(),
            (_a = (0, TileOwner_1.holderOf)(tile)) === null || _a === void 0 ? void 0 : _a.id(),
            ...(0, civics_1.civicsOf)(player, __classPrivateFieldGet(this, _LandWork_game, "f")).map(({ key }) => key),
            city.id(),
            worked,
            __classPrivateFieldGet(this, _LandWork_game, "f").playerResearch.getByPlayer(player).complete().length,
            (_b = (0, canHave_1.growingOn)(__classPrivateFieldGet(this, _LandWork_game, "f"), tile)) === null || _b === void 0 ? void 0 : _b.key,
            ...__classPrivateFieldGet(this, _LandWork_game, "f").tileImprovements
                .getByTile(tile)
                .map((improvement) => improvement.id()),
        ].join(), known = __classPrivateFieldGet(this, _LandWork_best, "f").get(tile);
        if (known !== undefined && known[0] === when) {
            return known[1];
        }
        const best = this.bestFor(tile, player, city, worked);
        __classPrivateFieldGet(this, _LandWork_best, "f").set(tile, [when, best]);
        return best;
    }
    bestFor(tile, player, city, worked) {
        var _a;
        const weights = __classPrivateFieldGet(this, _LandWork_land, "f").weights(city), here = (_a = __classPrivateFieldGet(this, _LandWork_game, "f").tileImprovements
            .getByTile(tile)
            .map((improvement) => (0, improvementTable_1.knownImprovement)(improvement))
            .find((known) => known !== null)) !== null && _a !== void 0 ? _a : null, now = here === null ? 0 : this.worthWith(tile, player, here, weights), available = __classPrivateFieldGet(this, _LandWork_game, "f").rules.get(Available_1.default), [best] = [...jobFor]
            .filter(([known]) => known !== here &&
            available.some((rule) => rule.validate(tile, known.improvement, player)) &&
            (0, CanImprove_1.canImprove)(tile, known.improvement, player, __classPrivateFieldGet(this, _LandWork_game, "f").rules))
            .map(([known, job]) => [
            known,
            this.worthWith(tile, player, known, weights) -
                this.clears(tile, job, weights) -
                now,
        ])
            .sort(([, a], [, b]) => b - a);
        return best === undefined || best[1] <= (here === null ? 0 : exports.WORTH_CHANGING)
            ? null
            : [best[0], best[1] * (worked ? 1 : exports.UNWORKED)];
    }
    hasRoute(tile) {
        return __classPrivateFieldGet(this, _LandWork_game, "f").tileImprovements
            .getByTile(tile)
            .some((improvement) => improvementTable_1.routeTable.some(({ improvement: Route }) => improvement instanceof Route));
    }
    /** A resource needs a road to get to the cities, but is no use to them before it's worked. */
    wantsRoad(tile, player) {
        var _a;
        const resource = (_a = (0, resourceOn_1.resourceKnownTo)(tile, player, __classPrivateFieldGet(this, _LandWork_game, "f"))) === null || _a === void 0 ? void 0 : _a.entry.key;
        return (resource !== undefined &&
            !this.hasRoute(tile) &&
            __classPrivateFieldGet(this, _LandWork_game, "f").tileImprovements
                .getByTile(tile)
                .some((improvement) => {
                var _a, _b;
                return (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.bonusTypeStructs) === null || _b === void 0 ? void 0 : _b.some(({ bonusTrade, bonusType }) => bonusTrade && bonusType === resource);
            }));
    }
    /** The jobs on `tile` that are worth doing. */
    jobs(tile, player) {
        if (!tile.isLand() ||
            __classPrivateFieldGet(this, _LandWork_game, "f").cities.getByTile(tile) !== null ||
            (0, guards_1.isDangerous)(tile, player, __classPrivateFieldGet(this, _LandWork_game, "f"))) {
            return [];
        }
        const best = this.best(tile, player), turns = (job) => Math.ceil((0, work_1.jobWork)(job.build, tile, __classPrivateFieldGet(this, _LandWork_game, "f")) / WORK_A_TURN), jobs = [];
        if (best !== null) {
            const job = jobFor.get(best[0]);
            jobs.push({
                improvement: called(job.job.name),
                action: called(job.job.name),
                value: best[1],
                turns: turns(job),
            });
        }
        if (this.wantsRoad(tile, player) &&
            __classPrivateFieldGet(this, _LandWork_land, "f").cityFor(tile, player) !== null) {
            jobs.push({
                improvement: 'road',
                value: exports.RESOURCE,
                turns: turns(workerJobs_1.workerJobs.find(({ build: { key } }) => key === 'Road')),
            });
        }
        return jobs;
    }
    /**
     * Whether a worker may do `job` on `tile` of its own accord: nothing where an enemy is near, nor what the shared
     *  computer players know of Civ1's land, nor a route before the land in use is seen to. A person's Workers on Automate may, as one with nothing it may do is
     *  handed back.
     */
    allows(tile, player, job) {
        if ((0, guards_1.isDangerous)(tile, player, __classPrivateFieldGet(this, _LandWork_game, "f"))) {
            return false;
        }
        if (!(0, TerrainWorkSite_1.isRouteJob)(job)) {
            return job !== 'irrigation' && job !== 'mine';
        }
        const found = __classPrivateFieldGet(this, _LandWork_land, "f").cityFor(tile, player);
        return (found === null ||
            (0, isHuman_1.default)(player, __classPrivateFieldGet(this, _LandWork_game, "f").clients) ||
            this.wantsRoad(tile, player) ||
            !__classPrivateFieldGet(this, _LandWork_land, "f").isWaiting(found[0]));
    }
}
exports.LandWork = LandWork;
_LandWork_best = new WeakMap(), _LandWork_game = new WeakMap(), _LandWork_land = new WeakMap();
exports.default = LandWork;
//# sourceMappingURL=LandWork.js.map