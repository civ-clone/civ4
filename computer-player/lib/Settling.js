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
var _Settling_areas, _Settling_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Settling = exports.SPARE = exports.LATER_SIZE = exports.SETTLING_SIZE = exports.SHARED = exports.RESOURCE = exports.ENOUGH = void 0;
const Yields_1 = require("../../world/Yields");
const guards_1 = require("./guards");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Units_1 = require("../../unit/Units");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const startTiles_1 = require("../../world/lib/startTiles");
const means_1 = require("./means");
const worldSize_1 = require("../../world/lib/worldSize");
/** What a site's tiles come to, at the least: about half of them good ones. */
exports.ENOUGH = 70;
/** What a resource to be had is worth to a site besides what it grows. */
exports.RESOURCE = 12;
/** What's within another city's reach already is worth this much of what it would be. */
exports.SHARED = 0.3;
/** How large a city is before it stops growing for Settlers' sake. */
exports.SETTLING_SIZE = 2;
/** And once there are others: it makes the next ones sooner for having grown. */
exports.LATER_SIZE = 3;
/** The least of its commerce a player has over after its costs for it to take on another city, past its first few. */
exports.SPARE = 0.5;
/** How many cities anybody founds, whatever they cost. */
const FIRST_FEW = 3;
/** How many times as many cities as the size of the world is meant for they stop at. */
const MOST = 2;
/** Where and how fast the computer players settle, for one game. */
class Settling {
    constructor(game) {
        _Settling_areas.set(this, new WeakMap());
        _Settling_game.set(this, void 0);
        __classPrivateFieldSet(this, _Settling_game, game, "f");
    }
    areaOf(tile) {
        const known = __classPrivateFieldGet(this, _Settling_areas, "f").get(tile);
        if (known !== undefined) {
            return known;
        }
        const area = [
            tile.getSurroundingArea(2).entries(),
            tile.getSurroundingArea(4).entries(),
        ];
        __classPrivateFieldGet(this, _Settling_areas, "f").set(tile, area);
        return area;
    }
    /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
    site(player, tile) {
        const holder = tile.isLand() ? (0, TileOwner_1.holderOf)(tile) : undefined;
        if (holder === undefined || (holder !== null && holder !== player)) {
            return null;
        }
        const land = (0, startTiles_1.siteWorth)(tile, __classPrivateFieldGet(this, _Settling_game, "f"));
        if (land < exports.ENOUGH) {
            return null;
        }
        const [reach, near] = this.areaOf(tile), cities = near.filter((other) => __classPrivateFieldGet(this, _Settling_game, "f").cities.getByTile(other) && (0, guards_1.knows)(player, other, __classPrivateFieldGet(this, _Settling_game, "f"))), free = reach.filter((other) => !cities.some((city) => city.distanceFrom(other) <= 2) &&
            [null, player].includes((0, TileOwner_1.holderOf)(other))), share = free.length / reach.length, worth = land * (share + (1 - share) * exports.SHARED) +
            free.filter((other) => (0, resourceOn_1.resourceKnownTo)(other, player, __classPrivateFieldGet(this, _Settling_game, "f")) &&
                (0, guards_1.knows)(player, other, __classPrivateFieldGet(this, _Settling_game, "f"))).length *
                exports.RESOURCE;
        return worth < exports.ENOUGH ? null : { worth, crowded: false };
    }
    /** Whether `player` can do with another city: they have few, or keep enough of what the rest make. */
    roomToGrow(player) {
        const cities = __classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player), { targetNumCities } = (0, worldSize_1.worldSizeOf)(__classPrivateFieldGet(this, _Settling_game, "f").landMasses);
        return (cities.length < FIRST_FEW ||
            (cities.length < targetNumCities * MOST &&
                (0, means_1.spareShare)(player, __classPrivateFieldGet(this, _Settling_game, "f")) >= exports.SPARE));
    }
    /** Workers for each city: one at the start, before there's anybody to join them. */
    workersWanted(player) {
        return Math.max(1, __classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player).length);
    }
    /** Whether `city` builds Settlers before anything else, and has somebody to go with them. */
    settlersFirst(city) {
        return (this.wantsToSettle(city) &&
            (0, guards_1.guardsOn)(city.tile(), city.player(), __classPrivateFieldGet(this, _Settling_game, "f")).length >=
                guards_1.GUARDS_TO_SETTLE);
    }
    /** Whether it would: it's large enough, with few enough of them about already. */
    wantsToSettle(city) {
        const player = city.player(), cities = __classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player), founders = __classPrivateFieldGet(this, _Settling_game, "f").units
            .getByPlayer(player)
            .filter((unit) => unit.hasTrait(FoundsCities_1.default)).length, onOrder = cities.filter((other) => {
            var _a;
            return other !== city &&
                ((_a = __classPrivateFieldGet(this, _Settling_game, "f").cityBuilds
                    .getByCity(other)
                    .building()) === null || _a === void 0 ? void 0 : _a.item()) === Units_1.Settlers;
        }).length;
        return (
        // Whoever an add-on keeps out of the contest for the world, as a city state, has the city it wants.
        (0, civilizations_1.default)([player], __classPrivateFieldGet(this, _Settling_game, "f").rules).length > 0 &&
            founders + onOrder < 1 + Math.floor(cities.length / 4) &&
            __classPrivateFieldGet(this, _Settling_game, "f").cityGrowth.getByCity(city).size() >=
                (cities.length > 1 ? exports.LATER_SIZE : exports.SETTLING_SIZE) &&
            (0, reduceYields_1.reduceYield)(city.yields(), Yields_1.Food) >= 0 &&
            this.roomToGrow(player));
    }
}
exports.Settling = Settling;
_Settling_areas = new WeakMap(), _Settling_game = new WeakMap();
exports.default = Settling;
//# sourceMappingURL=Settling.js.map