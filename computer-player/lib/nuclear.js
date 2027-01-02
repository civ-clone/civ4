"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOfUseIn = exports.isNuclear = exports.targetFor = exports.harmAt = exports.WORTH_SENDING = void 0;
const weapons_1 = require("../../nuclear/lib/weapons");
const apart_1 = require("../../world/lib/apart");
const attitude_1 = require("../../diplomacy/lib/attitude");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const improvementTable_1 = require("../../improvements/improvementTable");
const unitTable_1 = require("../../unit/unitTable");
const resourceOn_1 = require("../../resources/lib/resourceOn");
/** What makes one that goes only so far worth sending, by `harmAt`: about a city of eight's worth. */
exports.WORTH_SENDING = 100;
/**
 * How much more harm than good one would do over `tile`, for `player` to send it: to its enemies' soldiers, cities and
 *  land, against its own and anybody else's. How each counts follows how the original goes about it.
 */
const harmAt = (tile, range, player, game) => (0, weapons_1.blastTiles)(tile, range).reduce((total, each) => {
    const holder = (0, TileOwner_1.holderOf)(each), city = game.cities.getByTile(each), 
    // To spoil its own land is worse than to spoil an enemy's is good.
    side = holder === null
        ? 0
        : holder === player
            ? -2
            : (0, weapons_1.isAtWarWith)(player, holder, game)
                ? 1
                : -10, improved = game.tileImprovements
        .getByTile(each)
        .some((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null), units = game.units
        .getByTile(each)
        .filter((unit) => {
        var _a;
        return !unit.destroyed() &&
            ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.nukeImmune) !== true &&
            (0, seen_1.isSeenBy)(unit, player, game.rules);
    })
        .reduce((sum, unit) => sum +
        (unit.player() === player
            ? -15
            : !(0, weapons_1.isAtWarWith)(player, unit.player(), game)
                ? -20
                : (each.isWater() ? 25 : 12) *
                    (unit.damage() * 2 > defines_1.defines.MAX_HIT_POINTS ? 2 : 1)), 0);
    return (total +
        units +
        side *
            ((improved ? 10 : 0) +
                ((0, resourceOn_1.resourceOn)(each, game.terrainFeatures) === null ? 0 : 20)) +
        (city === null
            ? 0
            : Math.max(0, side * (15 * game.cityGrowth.getByCity(city).size() - 20))));
}, 0);
exports.harmAt = harmAt;
/** How good a target `city` is for one that goes anywhere: the more, the larger it is and the more there is about it. */
const cityWorth = (city, range, game) => {
    const size = game.cityGrowth.getByCity(city).size();
    return (2 * size +
        Math.max(0, size - 10) +
        Math.floor(game.rng() * (size + 1)) +
        (0, weapons_1.blastTiles)(city.tile(), range).filter((tile) => (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures) !== null ||
            game.tileImprovements
                .getByTile(tile)
                .some((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null)).length);
};
/**
 * Where `unit`'s player would send it now, if anywhere. One that goes anywhere is for the cities of an enemy its leader
 *  can't abide. One that doesn't is for whatever it would do enough harm to.
 */
const targetFor = (unit, game) => {
    var _a, _b, _c, _d;
    const player = unit.player(), range = (_a = (0, weapons_1.blastOf)(unit)) !== null && _a !== void 0 ? _a : 0, reach = (_b = (0, unitTable_1.unitEntry)(unit)) === null || _b === void 0 ? void 0 : _b.airRange, worths = reach === undefined
        ? (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
            .filter((other) => other !== player &&
            (0, weapons_1.isAtWarWith)(player, other, game) &&
            (0, attitude_1.attitudeLevel)(player, other, game) === 'Furious')
            .flatMap((other) => game.cities.getByPlayer(other))
            .filter((city) => (0, weapons_1.mayStrike)(unit, city.tile(), game))
            .map((city) => [city.tile(), cityWorth(city, range, game)])
        : (0, weapons_1.blastTiles)(unit.tile(), reach)
            .filter((tile) => (0, weapons_1.mayStrike)(unit, tile, game))
            .map((tile) => [
            tile,
            (0, exports.harmAt)(tile, range, player, game),
        ])
            .filter(([, harm]) => harm >= exports.WORTH_SENDING);
    return (_d = (_c = worths.sort(([, one], [, other]) => other - one)[0]) === null || _c === void 0 ? void 0 : _c[0]) !== null && _d !== void 0 ? _d : null;
};
exports.targetFor = targetFor;
/** Whether `item`, which a city makes, is a nuclear weapon. */
const isNuclear = (item) => {
    var _a;
    return typeof item === 'function' &&
        ((_a = (0, unitTable_1.knownUnit)(item)) === null || _a === void 0 ? void 0 : _a.entry.nukeRange) !== undefined;
};
exports.isNuclear = isNuclear;
/** Whether what `UnitType` is would be any use kept in `city`: nobody moves one far yet, so somebody's city has to be in reach. */
const isOfUseIn = (city, UnitType, game) => {
    var _a;
    const reach = (_a = (0, unitTable_1.knownUnit)(UnitType)) === null || _a === void 0 ? void 0 : _a.entry.airRange;
    return (reach === undefined ||
        game.cities
            .entries()
            .some((other) => other.player() !== city.player() &&
            (0, apart_1.apart)(city.tile(), other.tile()).distance <= reach));
};
exports.isOfUseIn = isOfUseIn;
//# sourceMappingURL=nuclear.js.map