"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthOf = void 0;
const Fortune_1 = require("../../events/Fortune");
const causes_1 = require("../../city/lib/causes");
const power_1 = require("../../city/lib/power");
const civics_1 = require("../../civics/lib/civics");
const traits_1 = require("../../civilizations/lib/traits");
const bonuses_1 = require("../../tables/bonuses");
const defines_1 = require("../../tables/defines");
const terrainTable_1 = require("../../world/terrainTable");
const freshWater_1 = require("../../world/lib/freshWater");
const level_1 = require("../../difficulty/level");
const resources_1 = require("../../network/lib/resources");
const CitySabotage_1 = require("../../espionage/CitySabotage");
const buildings_1 = require("../../buildings/lib/buildings");
/** What keeps `city`'s people well, or makes them ill where it's below nothing. */
const healthOf = (city, game) => {
    const player = city.player(), working = (0, buildings_1.workingIn)(city, game), resources = (0, resources_1.resourcesOf)(city, game), 
    // By the tile, in hundredths, which come to a whole number once they're added up: the good apart from the bad.
    growing = city
        .tiles()
        .entries()
        .flatMap((tile) => game.terrainFeatures.getByTerrain(tile.terrain()))
        .map((feature) => { var _a, _b; return (_b = (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.healthPercent) !== null && _b !== void 0 ? _b : 0; }), grown = (isGood) => Math.trunc(growing
        .filter((percent) => percent > 0 === isGood)
        .reduce((total, percent) => total + percent, 0) / 100), isPowered = (0, power_1.hasPower)(city, game), onlyGood = working.some(({ entry }) => entry.buildingOnlyHealthy), buildings = [
        ...working.flatMap(({ building, kind }) => [city, player]
            .flatMap((of) => (0, Fortune_1.buildingFortunes)(of, kind.key, game))
            .filter(([name]) => name === Fortune_1.HEALTH)
            .map(([, amount]) => [amount, building.name])),
        ...working.map(({ building, entry }) => { var _a; return [(_a = entry.health) !== null && _a !== void 0 ? _a : 0, building.name]; }),
        ...(0, buildings_1.workingFor)(player, game).map(({ building, entry }) => { var _a; return [(_a = entry.globalHealth) !== null && _a !== void 0 ? _a : 0, building.name]; }),
    ], causes = [
        [
            working.some(({ entry }) => entry.noUnhealthyPopulation)
                ? 0
                : -game.cityGrowth.getByCity(city).size(),
            'people',
        ],
        [
            (0, freshWater_1.hasFreshWater)(city.tile(), game.terrainFeatures)
                ? defines_1.defines.FRESH_WATER_HEALTH_CHANGE
                : 0,
            'fresh-water',
        ],
        [-(0, CitySabotage_1.sufferedBy)(city, game).ill, 'poisoned-water'],
        [
            (0, Fortune_1.fortuneOf)(city, Fortune_1.HEALTH, game) + (0, Fortune_1.fortuneOf)(player, Fortune_1.HEALTH, game),
            'event',
        ],
        [grown(true), 'land'],
        [grown(false), 'land'],
        [isPowered ? defines_1.defines.POWER_HEALTH_CHANGE : 0, 'power'],
        [
            isPowered && !(0, power_1.hasCleanPower)(city, game)
                ? defines_1.defines.DIRTY_POWER_HEALTH_CHANGE
                : 0,
            'dirty-power',
        ],
        [
            (0, level_1.levelOf)(player, game.difficulty, game.clients).healthBonus,
            'difficulty',
        ],
        ...(0, traits_1.fromTraits)(player, ({ health }) => health).map(([source, amount]) => [amount, source]),
        ...(0, civics_1.fromCivics)(player, ({ extraHealth }) => extraHealth, game).map(([source, amount]) => [amount, source]),
        ...working.flatMap(({ kind }) => (0, civics_1.fromCivics)(player, ({ buildingHealthChanges }) => buildingHealthChanges === null || buildingHealthChanges === void 0 ? void 0 : buildingHealthChanges[kind.key], game).map(([source, amount]) => [amount, source])),
        ...(0, causes_1.learnt)(player, 'health', game),
        ...bonuses_1.bonuses
            .filter(({ key }) => resources.has(key))
            .map(({ health, key }) => [health !== null && health !== void 0 ? health : 0, key]),
        ...working.flatMap(({ building, entry }) => {
            var _a;
            return Object.entries((_a = entry.bonusHealthChanges) !== null && _a !== void 0 ? _a : {})
                .filter(([key]) => resources.has(key))
                .map(([, amount]) => [amount, building.name]);
        }),
        ...buildings.filter(([amount]) => amount > 0 || !onlyGood),
    ];
    return causes.filter(([amount]) => amount !== 0);
};
exports.healthOf = healthOf;
exports.default = exports.healthOf;
//# sourceMappingURL=health.js.map