"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.costsOf = exports.inflationFor = exports.UNIT_UPKEEP = exports.SUPPLY = exports.INFLATION = exports.CITY_UPKEEP = void 0;
const computersPay_1 = require("../../difficulty/computersPay");
const defines_1 = require("../../tables/defines");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const maintenance_1 = require("./maintenance");
const speeds_1 = require("../../tables/speeds");
/** What each thing a player pays for is called among what their treasury gains. */
exports.CITY_UPKEEP = 'upkeep', exports.INFLATION = 'inflation', exports.SUPPLY = 'supply', exports.UNIT_UPKEEP = 'unit-upkeep';
const speed = speeds_1.speeds.find(({ key }) => key === 'Normal');
/** What `units`, all that a player has, cost beyond those a player has for nothing. Those that fight cost no more, without civics that say so. */
const unitCost = (player, units, game) => {
    const cities = game.cities.getByPlayer(player), people = cities.reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0), level = (0, level_1.levelOf)(player, game.difficulty, game.clients), 
    // A computer player has more for nothing once it has met a person.
    given = !(0, isHuman_1.default)(player, game.clients) &&
        game.players.some((other) => other !== player &&
            (0, isHuman_1.default)(other, game.clients) &&
            (0, hasMet_1.hasMet)(player, other, game))
        ? cities.length
        : 0, free = level.freeUnits +
        defines_1.defines.INITIAL_BASE_FREE_UNITS +
        Math.floor((people * defines_1.defines.INITIAL_FREE_UNITS_POPULATION_PERCENT) / 100) +
        given;
    return Math.floor((Math.max(0, units.length - free) *
        defines_1.defines.INITIAL_GOLD_PER_UNIT *
        level.unitCostPercent) /
        100);
};
/** What it costs to keep those of `units` who are beyond their own borders. */
const supplyCost = (player, units) => Math.floor((Math.max(0, units.filter((unit) => (0, TileOwner_1.holderOf)(unit.tile()) !== player).length -
    defines_1.defines.INITIAL_FREE_OUTSIDE_UNITS) *
    defines_1.defines.INITIAL_OUTSIDE_UNIT_GOLD_PERCENT) /
    100);
/** By how many percent everything costs `player` more than it did, which goes up as the game goes on. */
const inflationFor = (player, game) => {
    const turns = game.turn.value() + speed.inflationOffset;
    if (turns <= 0) {
        return 0;
    }
    const level = (0, level_1.levelOf)(player, game.difficulty, game.clients), each = Math.floor((Math.floor((speed.inflationPercent * level.inflationPercent) / 100) *
        (0, computersPay_1.computersPay)(player, 100, ({ aiInflationPercent }) => aiInflationPercent, game, 0)) /
        100);
    return (Math.floor((turns * each) / 100) +
        Math.floor((turns * (turns - 1) * each * each) / 2000000));
};
exports.inflationFor = inflationFor;
/** All that `player` pays a turn, each thing less than nothing. The barbarians pay for nothing. */
const costsOf = (player, game) => {
    if ((0, isBarbarian_1.default)(player)) {
        return [];
    }
    const units = game.units.getByPlayer(player), upkeep = Math.floor(game.cities
        .getByPlayer(player)
        .reduce((total, city) => total + (0, maintenance_1.maintenanceOf)(city, game), 0) / 100), unitUpkeep = (0, computersPay_1.computersPay)(player, unitCost(player, units, game), ({ aiUnitCostPercent }) => aiUnitCostPercent, game, 0), supply = (0, computersPay_1.computersPay)(player, supplyCost(player, units), ({ aiUnitSupplyPercent }) => aiUnitSupplyPercent, game, 0);
    return [
        { source: exports.CITY_UPKEEP, value: -upkeep },
        { source: exports.UNIT_UPKEEP, value: -unitUpkeep },
        { source: exports.SUPPLY, value: -supply },
        {
            source: exports.INFLATION,
            value: -Math.floor(((upkeep + unitUpkeep + supply) * (0, exports.inflationFor)(player, game)) / 100),
        },
    ].filter(({ value }) => value < 0);
};
exports.costsOf = costsOf;
exports.default = exports.costsOf;
//# sourceMappingURL=costs.js.map