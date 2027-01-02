"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canAfford = exports.priceAt = exports.guardOf = void 0;
const religions_1 = require("../../religion/lib/religions");
const points_1 = require("./points");
const espionage_1 = require("../../tables/espionage");
const Buildings_1 = require("../../buildings/Buildings");
const apart_1 = require("../../world/lib/apart");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const defines_1 = require("../../tables/defines");
const routes_1 = require("../../trade/lib/routes");
const stillness_1 = require("../../unit/lib/stillness");
const buildings_1 = require("../../buildings/lib/buildings");
const watchfulness = espionage_1.espionage.find(({ counterespionageMod }) => counterespionageMod !== undefined);
/** How much dearer `percent` more makes what's already `modifier` percent of its price, in whole percents. */
const dearer = (modifier, percent) => Math.trunc((modifier * (100 + percent)) / 100);
/** As far apart as two tiles of this world could be. */
const farthest = (tile) => {
    // Halfway round, where it goes round.
    const world = tile.map(), x = Math.floor(world.width() / 2), y = world.height() - 1;
    return Math.max(x, y) + Math.floor(Math.min(x, y) / 2);
};
/** What a city does to keep spies out, in percent of what they'd pay. */
const guardOf = (city, game) => (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.espionageDefense) !== null && _a !== void 0 ? _a : 0); }, 0);
exports.guardOf = guardOf;
/** How much dearer what `player` would do in `city` is than elsewhere, in percent of it. */
const cityModifier = (player, city, game) => {
    const religion = (0, religions_1.stateReligionOf)(player, game), ours = (0, cityCulture_1.cultureOf)(city, game, player), theirs = (0, cityCulture_1.cultureOf)(city, game), believes = religion !== null && (0, religions_1.hasReligion)(city, religion.entry.key, game);
    return [
        defines_1.defines.ESPIONAGE_CITY_POP_EACH_MOD *
            (game.cityGrowth.getByCity(city).size() - 1),
        (0, routes_1.routesOf)(city, game).some(({ city: to }) => to.player() === player)
            ? defines_1.defines.ESPIONAGE_CITY_TRADE_ROUTE_MOD
            : 0,
        !believes
            ? 0
            : ((0, religions_1.stateReligionOf)(city.player(), game) === religion
                ? 0
                : defines_1.defines.ESPIONAGE_CITY_RELIGION_STATE_MOD) +
                (game.cities
                    .getByPlayer(player)
                    .some((each) => (0, religions_1.isHolyCity)(each, religion, game))
                    ? defines_1.defines.ESPIONAGE_CITY_HOLY_CITY_MOD
                    : 0),
        -Math.trunc((ours * defines_1.defines.ESPIONAGE_CULTURE_MULTIPLIER_MOD) /
            Math.max(1, ours + theirs)),
        (0, exports.guardOf)(city, game),
    ].reduce(dearer, 100);
};
/** How much more it costs to do anything far from home. */
const distanceModifier = (player, on, tile, { selectPlot, targetsCity }, game) => {
    const capital = (of) => { var _a, _b; return (_b = (_a = (0, capitalChanged_1.capitalOf)(of, Buildings_1.Palace, game.cityImprovements)) === null || _a === void 0 ? void 0 : _a.tile()) !== null && _b !== void 0 ? _b : null; }, home = capital(player), to = selectPlot || targetsCity ? tile : capital(on), most = Math.max(1, farthest(tile));
    return Math.trunc((((home === null || to === null ? most : (0, apart_1.apart)(home, to).distance) + most) *
        defines_1.defines.ESPIONAGE_DISTANCE_MULTIPLIER_MOD) /
        most);
};
/** How much more it costs those who've spent less on spies than whoever they'd spy on, and less those who've spent more. */
const spendingModifier = (player, on, game) => {
    const ours = (0, points_1.pointsEver)(player, game), theirs = (0, points_1.pointsEver)(on, game);
    return Math.trunc((defines_1.defines.ESPIONAGE_SPENDING_MULTIPLIER * (2 * theirs + ours)) /
        Math.max(1, theirs + 2 * ours));
};
/**
 * What a mission of so many points by itself costs `player` against `on`, there, by `spy` or by what they've gathered
 *  alone: less the longer a spy has lain low, and more while they're watched for.
 */
const priceAt = (mission, player, on, tile, spy, game) => {
    var _a;
    const city = mission.targetsCity ? game.cities.getByTile(tile) : null, modifier = [
        distanceModifier(player, on, tile, mission, game) - 100,
        spy === null
            ? 0
            : -(0, stillness_1.turnsStill)(spy, game) *
                defines_1.defines.ESPIONAGE_EACH_TURN_UNIT_COST_DECREASE,
        spendingModifier(player, on, game) - 100,
        (0, points_1.isWatchingFor)(on, player, game)
            ? ((_a = watchfulness.counterespionageMod) !== null && _a !== void 0 ? _a : 100) - 100
            : 0,
    ].reduce(dearer, city === null ? 100 : cityModifier(player, city, game));
    return (base) => Math.max(0, Math.trunc((base * modifier) / 100));
};
exports.priceAt = priceAt;
/** Whether `player` has gathered as much as `cost` against `on`. Having none at all is never enough. */
const canAfford = (player, on, cost, game) => (0, points_1.pointsAgainst)(player, on, game) >= Math.max(1, cost);
exports.canAfford = canAfford;
//# sourceMappingURL=cost.js.map