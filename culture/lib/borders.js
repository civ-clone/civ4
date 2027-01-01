"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mostPeopleIn = exports.admiredIn = exports.drawBorders = exports.claims = exports.spreadCulture = exports.reachedFrom = void 0;
const apart_1 = require("../../world/lib/apart");
const CityTemper_1 = require("../CityTemper");
const cityCulture_1 = require("./cityCulture");
const CultureOnTile_1 = require("../CultureOnTile");
const defines_1 = require("../../tables/defines");
const territory_1 = require("@civ-clone/base-territory/territory");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** How far off a city works the land. */
const WORKED = 2;
const rings = new WeakMap();
/** The tiles as far from `centre` as culture of that level reaches, and how far each is: at least one, itself included. */
const reachedFrom = (centre, level) => {
    var _a;
    const known = (_a = rings.get(centre)) !== null && _a !== void 0 ? _a : new Map();
    rings.set(centre, known);
    if (!known.has(level)) {
        known.set(level, level === 0
            ? []
            : [...new Set([centre, ...centre.getSurroundingArea(level).entries()])]
                .map((tile) => [
                tile,
                Math.max(1, (0, apart_1.apart)(centre, tile).distance),
            ])
                .filter(([, distance]) => distance <= level));
    }
    return known.get(level);
};
exports.reachedFrom = reachedFrom;
// What land is near a tile is the same for good.
const landsNear = new WeakMap();
/** Whether a city somewhere on `land` could work `tile`: far out to sea, nobody's culture is felt. */
const isWorthHolding = (tile, land, { landMasses }) => {
    if (!landsNear.has(tile)) {
        landsNear.set(tile, new Set((0, exports.reachedFrom)(tile, WORKED)
            .filter(([near]) => near.isLand())
            .map(([near]) => landMasses.getByTile(near))));
    }
    return landsNear.get(tile).has(land);
};
/** A turn of `city`'s culture is felt about it, the more the nearer and the more it makes. */
const spreadCulture = (city, rate, game) => {
    if ((0, cityCulture_1.cultureOf)(city, game) <= 0) {
        return;
    }
    const level = (0, cityCulture_1.levelOf)(city, game), land = game.landMasses.getByTile(city.tile()), tiles = game.extension(CultureOnTile_1.cultureOnTiles);
    (0, exports.reachedFrom)(city.tile(), level)
        .filter(([tile]) => isWorthHolding(tile, land, game))
        .forEach(([tile, distance]) => tiles.add(tile, city.player(), (level - distance) * defines_1.defines.CITY_FREE_CULTURE_GROWTH_FACTOR +
        Math.floor(rate) +
        1));
};
exports.spreadCulture = spreadCulture;
const reachOfAll = (cities, game) => {
    const reached = new Map();
    cities.forEach((city) => (0, exports.reachedFrom)(city.tile(), (0, cityCulture_1.levelOf)(city, game)).forEach(([tile, distance]) => {
        var _a;
        const reach = (_a = reached.get(tile)) !== null && _a !== void 0 ? _a : new Map(), nearest = reach.get(city.player());
        if (nearest === undefined || distance < nearest.distance) {
            reach.set(city.player(), { city, distance });
        }
        reached.set(tile, reach);
    }));
    return reached;
};
/** Who has the most culture on `tile`, of those whose cities reach it: whoever holds it already, if it's as much as anybody's. */
const winnerOf = (tile, reach, game) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return game
        .extension(CultureOnTile_1.cultureOnTiles)
        .getByTile(tile)
        .filter((entry) => entry.value() > 0 && reach.has(entry.player()))
        .reduce(([best, most], entry) => entry.value() > most ||
        (entry.value() === most && entry.player() === holder)
        ? [entry.player(), entry.value()]
        : [best, most], [null, 0])[0];
};
const standing = (game, founded) => [
    ...new Set([
        ...game.cities.filter((city) => !city.destroyed()),
        // It may not be there with the rest yet.
        ...(founded === undefined ? [] : [founded]),
    ]),
];
/**
 * Which city holds each tile: the nearest of whoever's culture is most felt there. One that's nobody's with the same
 *  player's on every side of it is theirs as well. A city's own tile is its own, whoever's culture is felt there.
 */
const claims = (game, founded) => {
    const cities = standing(game, founded), held = new Map();
    reachOfAll(cities, game).forEach((reach, tile) => {
        const winner = winnerOf(tile, reach, game);
        if (winner !== null) {
            held.set(tile, reach.get(winner).city);
        }
    });
    cities.forEach((city) => held.set(city.tile(), city));
    const enclosed = new Map();
    held.forEach((_, tile) => tile
        .getAdjacent()
        .filter((gap) => !held.has(gap) && !enclosed.has(gap))
        .forEach((gap) => {
        const [first, ...rest] = gap
            .getAdjacent()
            .map((beside) => held.get(beside));
        if (first !== undefined &&
            rest.every((other) => (other === null || other === void 0 ? void 0 : other.player()) === first.player())) {
            enclosed.set(gap, first);
        }
    }));
    enclosed.forEach((city, tile) => held.set(tile, city));
    return held;
};
exports.claims = claims;
/** Works out everybody's borders again, and has what changed take effect. */
const drawBorders = (game, founded) => (0, territory_1.holdTiles)(game, (0, exports.claims)(game, founded));
exports.drawBorders = drawBorders;
/**
 * Whose culture is most felt in `city` itself, of those whose cities reach it, its owner included. They may be whoever its
 *  people would rather belong to.
 */
const admiredIn = (city, game) => {
    const near = standing(game).filter((other) => Math.max(1, (0, apart_1.apart)(other.tile(), city.tile()).distance) <=
        (0, cityCulture_1.levelOf)(other, game));
    const reach = reachOfAll(near, game).get(city.tile());
    return reach === undefined ? null : winnerOf(city.tile(), reach, game);
};
exports.admiredIn = admiredIn;
/** The most people `city` has ever had. */
const mostPeopleIn = (city, game) => {
    var _a, _b;
    return Math.max((_b = (_a = game.extension(CityTemper_1.cityTempers).getByCity(city)) === null || _a === void 0 ? void 0 : _a.mostPeople()) !== null && _b !== void 0 ? _b : 1, game.cityGrowth.getByCity(city).size());
};
exports.mostPeopleIn = mostPeopleIn;
//# sourceMappingURL=borders.js.map