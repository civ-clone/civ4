"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maintenanceOf = exports.maintenancePercent = exports.furthestApart = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const buildings_1 = require("../../buildings/lib/buildings");
const civics_1 = require("../../civics/lib/civics");
const Buildings_1 = require("../../buildings/Buildings");
const apart_1 = require("../../world/lib/apart");
const upkeep_1 = require("../../corporations/lib/upkeep");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const defines_1 = require("../../tables/defines");
const inDisorder_1 = require("../../city/lib/inDisorder");
const celebration_1 = require("../../happiness/lib/celebration");
const level_1 = require("../../difficulty/level");
const worldSize_1 = require("../../world/lib/worldSize");
/** The furthest apart two tiles of `world` can be, as `apart` counts it. */
const furthestApart = (world) => {
    const sides = [
        world.wrapsX() ? Math.floor(world.width() / 2) : world.width() - 1,
        world.wrapsY() ? Math.floor(world.height() / 2) : world.height() - 1,
    ];
    return Math.max(1, Math.max(...sides) + Math.floor(Math.min(...sides) / 2));
};
exports.furthestApart = furthestApart;
/** `amount` by each of `percents` in turn, rounded down each time. */
const times = (amount, ...percents) => percents.reduce((total, percent) => Math.floor((total * percent) / 100), amount);
/**
 * What a city costs for being far off: from the nearest of its player's seats of government, or from whichever of their
 *  cities is the furthest, if that's less.
 */
const distanceIn = (city, size, game) => {
    const world = city.tile().map(), furthest = (0, exports.furthestApart)(world), worldSize = (0, worldSize_1.worldSizeOf)(game.landMasses), level = (0, level_1.levelOf)(city.player(), game.difficulty, game.clients), byCivics = (0, civics_1.civicTotal)(city.player(), ({ distanceMaintenanceModifier }) => distanceMaintenanceModifier, game), costs = game.cities.getByPlayer(city.player()).map((other) => ({
        cost: Math.floor(times(Math.floor((100 *
            defines_1.defines.MAX_DISTANCE_CITY_MAINTENANCE *
            (0, apart_1.apart)(city.tile(), other.tile()).distance *
            (size + 7)) /
            10), Math.max(0, 100 + byCivics), worldSize.distanceMaintenancePercent, level.distanceMaintenancePercent) / furthest),
        governs: (0, buildings_1.buildingsIn)(other, game).some(({ entry }) => entry.governmentCenter),
    }));
    return Math.min(Math.max(0, ...costs.map(({ cost }) => cost)), ...costs.filter(({ governs }) => governs).map(({ cost }) => cost));
};
/** What it costs for how many cities its player has, and those who serve them. */
const numbersIn = (city, size, game) => {
    const level = (0, level_1.levelOf)(city.player(), game.difficulty, game.clients);
    return Math.min(level.maxNumCitiesMaintenance * 100, [city.player(), ...(0, vassals_1.vassalsOf)(city.player(), game)].reduce((total, player) => total + game.cities.getByPlayer(player).length, 0) *
        times(Math.floor((100 * (size + 17)) / 18), (0, worldSize_1.worldSizeOf)(game.landMasses).numCitiesMaintenancePercent, level.numCitiesMaintenancePercent));
};
/** And what it costs to be overseas, by how many more they have on the same land. */
const coloniesIn = (city, size, distance, game) => {
    const capital = (0, capitalChanged_1.capitalOf)(city.player(), Buildings_1.Palace, game.cityImprovements), landOf = (other) => game.landMasses.getByTile(other.tile()), here = landOf(city);
    if (capital !== null && landOf(capital) === here) {
        return 0;
    }
    const level = (0, level_1.levelOf)(city.player(), game.difficulty, game.clients), others = game.cities
        .getByPlayer(city.player())
        .filter((other) => landOf(other) === here).length - 1, cost = others *
        times(Math.floor((100 * (size + 17)) / 18), (0, worldSize_1.worldSizeOf)(game.landMasses).colonyMaintenancePercent, level.colonyMaintenancePercent);
    return Math.min(Math.floor((cost * cost) / 100), Math.floor((level.maxColonyMaintenance * distance) / 100));
};
/** In percent, how much of what `city` would cost by itself it does, for what's been built there. */
const maintenancePercent = (city, game) => Math.max(0, (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.maintenanceModifier) !== null && _a !== void 0 ? _a : 0); }, 100));
exports.maintenancePercent = maintenancePercent;
/** What `city` costs its player a turn, in hundredths of a gold: nothing while it does nothing, or is celebrating. */
const maintenanceOf = (city, game) => {
    if ((0, celebration_1.isCelebrating)(city, game) || (0, inDisorder_1.inDisorder)(city, [], game)) {
        return 0;
    }
    const size = game.cityGrowth.getByCity(city).size(), distance = distanceIn(city, size, game);
    return times(distance +
        numbersIn(city, size, game) +
        coloniesIn(city, size, distance, game) +
        (0, upkeep_1.branchesCost)(city, game), (0, exports.maintenancePercent)(city, game));
};
exports.maintenanceOf = maintenanceOf;
exports.default = exports.maintenanceOf;
//# sourceMappingURL=maintenance.js.map