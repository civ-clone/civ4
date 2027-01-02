"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moodOf = exports.angerOf = void 0;
const Fortune_1 = require("../../events/Fortune");
const vassals_1 = require("../../vassals/lib/vassals");
const anger_1 = require("../../civics/lib/anger");
const anger_2 = require("../../religion/lib/anger");
const religions_1 = require("../../religion/lib/religions");
const civics_1 = require("../../civics/lib/civics");
const worldSize_1 = require("../../world/lib/worldSize");
const TradeRates_1 = require("../../trade-rate/TradeRates");
const traits_1 = require("../../civilizations/lib/traits");
const bonuses_1 = require("../../tables/bonuses");
const anger_3 = require("../../culture/lib/anger");
const defines_1 = require("../../tables/defines");
const improvementTable_1 = require("../../improvements/improvementTable");
const level_1 = require("../../difficulty/level");
const resources_1 = require("../../network/lib/resources");
const CitySabotage_1 = require("../../espionage/CitySabotage");
const unitTable_1 = require("../../unit/unitTable");
const anger_4 = require("../../war-weariness/lib/anger");
const buildings_1 = require("../../buildings/lib/buildings");
const causes_1 = require("../../city/lib/causes");
/** How many there are in `city` whom its people feel the safer for. */
const guardsOf = (city, game) => game.units
    .getByTile(city.tile())
    .filter((unit) => { var _a; return unit.player() === city.player() && ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militaryHappiness); }).length;
/** Whether `city` is one of its player's largest, of as many as the world has room for: of two as large, the older is. */
const isAmongLargest = (city, game) => {
    const sizeOf = (each) => game.cityGrowth.getByCity(each).size(), size = sizeOf(city), all = game.cities.getByPlayer(city.player()), place = all.indexOf(city);
    return (all.filter((other, index) => sizeOf(other) > size || (sizeOf(other) === size && index < place)).length < (0, worldSize_1.worldSizeOf)(game.landMasses).targetNumCities);
};
/** What makes `city`'s people unhappy in proportion to how many they are: in thousandths of them. */
const angerOf = (city, game) => {
    const isGuarded = guardsOf(city, game) > 0;
    return [
        // One each, and a little over, which only tells in a city of hundreds.
        [defines_1.defines.PERCENT_ANGER_DIVISOR + 1, 'people'],
        ...(isGuarded
            ? []
            : [[defines_1.defines.NO_MILITARY_PERCENT_ANGER, 'no-garrison']]),
        [(0, anger_3.cultureAnger)(city, game), 'foreign-culture'],
        [(0, anger_2.religiousAnger)(city, game), 'religious-war'],
        [(0, anger_4.warAnger)(city, game), 'war-weariness'],
        ...(0, anger_1.civicAnger)(city, game),
    ];
};
exports.angerOf = angerOf;
/**
 * What makes `city` happy, or unhappy where it's below nothing. What its people are unhappy about by how many they are
 *  comes to a whole number once it's all added up.
 */
const moodOf = (city, game) => {
    const size = game.cityGrowth.getByCity(city).size(), player = city.player(), working = (0, buildings_1.workingIn)(city, game), resources = (0, resources_1.resourcesOf)(city, game), culture = game.playerTradeRates.getByPlayer(player).get(TradeRates_1.Culture).value(), here = game.landMasses.getByTile(city.tile()), anger = (0, exports.angerOf)(city, game), state = (0, religions_1.stateReligionOf)(player, game), angryUpTo = (count) => Math.floor(((0, causes_1.added)(anger.slice(0, count)) * size) / defines_1.defines.PERCENT_ANGER_DIVISOR), causes = [
        ...anger.map(([, source], index) => [
            angryUpTo(index) - angryUpTo(index + 1),
            source,
        ]),
        [-(0, CitySabotage_1.sufferedBy)(city, game).unhappy, 'stirred-up'],
        // What has befallen them, for good or for a while.
        [(0, Fortune_1.fortuneOf)(city, Fortune_1.HAPPY, game) + (0, Fortune_1.fortuneOf)(player, Fortune_1.HAPPY, game), 'event'],
        [
            (0, Fortune_1.fortuneOf)(city, Fortune_1.HAPPY_TURNS, game) > 0 ? defines_1.defines.TEMP_HAPPY : 0,
            'good-times',
        ],
        [(0, vassals_1.vassalsOf)(player, game).length * defines_1.defines.VASSAL_HAPPINESS, 'vassals'],
        [(0, vassals_1.isVassal)(player, game) ? -defines_1.defines.VASSAL_HAPPINESS : 0, 'master'],
        [(0, level_1.levelOf)(player, game.difficulty, game.clients).happyBonus, 'difficulty'],
        ...(0, traits_1.fromTraits)(player, ({ happiness }) => happiness).map(([source, amount]) => [amount, source]),
        ...(0, civics_1.fromCivics)(player, ({ happyPerMilitaryUnit }) => happyPerMilitaryUnit, game).map(([source, amount]) => [amount * guardsOf(city, game), source]),
        ...(isAmongLargest(city, game)
            ? (0, civics_1.fromCivics)(player, ({ largestCityHappiness }) => largestCityHappiness, game).map(([source, amount]) => [amount, source])
            : []),
        ...working.flatMap(({ kind }) => (0, civics_1.fromCivics)(player, ({ buildingHappinessChanges }) => buildingHappinessChanges === null || buildingHappinessChanges === void 0 ? void 0 : buildingHappinessChanges[kind.key], game).map(([source, amount]) => [amount, source])),
        ...(0, religions_1.religionsIn)(city, game).map((known) => [
            known === state
                ? defines_1.defines.INITIAL_STATE_RELIGION_HAPPINESS
                : defines_1.defines.INITIAL_NON_STATE_RELIGION_HAPPINESS +
                    (0, civics_1.civicTotal)(player, ({ nonStateReligionHappiness }) => nonStateReligionHappiness, game),
            known.entry.key,
        ]),
        ...(0, causes_1.learnt)(player, 'happiness', game),
        ...bonuses_1.bonuses
            .filter(({ key }) => resources.has(key))
            .map(({ happiness, key }) => [happiness !== null && happiness !== void 0 ? happiness : 0, key]),
        ...working.flatMap(({ building, kind }) => [city, player]
            .flatMap((of) => (0, Fortune_1.buildingFortunes)(of, kind.key, game))
            .filter(([name]) => name === Fortune_1.HAPPY)
            .map(([, amount]) => [amount, building.name])),
        ...working.flatMap(({ building, entry }) => {
            var _a, _b, _c, _d, _e;
            return [
                [
                    ((_a = entry.happiness) !== null && _a !== void 0 ? _a : 0) +
                        (state !== null && entry.religionType === state.entry.key
                            ? (_b = entry.stateReligionHappiness) !== null && _b !== void 0 ? _b : 0
                            : 0) +
                        (0, traits_1.byTrait)(player, entry.happinessTraits).reduce((total, [, amount]) => total + amount, 0) +
                        Math.floor((((_d = (_c = entry.commerceHappinesses) === null || _c === void 0 ? void 0 : _c.culture) !== null && _d !== void 0 ? _d : 0) * culture) / 100),
                    building.name,
                ],
                ...Object.entries((_e = entry.bonusHappinessChanges) !== null && _e !== void 0 ? _e : {})
                    .filter(([key]) => resources.has(key))
                    .map(([, amount]) => [amount, building.name]),
            ];
        }),
        // A wonder that's felt wherever its player has a city on the same land.
        ...game.cities
            .getByPlayer(player)
            .filter((other) => game.landMasses.getByTile(other.tile()) === here)
            .flatMap((other) => (0, buildings_1.workingIn)(other, game))
            .map(({ building, entry }) => {
            var _a;
            return [
                (_a = entry.areaHappiness) !== null && _a !== void 0 ? _a : 0,
                building.name,
            ];
        }),
        ...city
            .tiles()
            .entries()
            .flatMap((tile) => game.tileImprovements.getByTile(tile))
            .map((improvement) => {
            var _a, _b;
            return [
                (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.happiness) !== null && _b !== void 0 ? _b : 0,
                improvement.constructor.name,
            ];
        }),
    ];
    return causes.filter(([amount]) => amount > 0 ||
        (amount < 0 && !working.some(({ entry }) => entry.noUnhappiness)));
};
exports.moodOf = moodOf;
exports.default = exports.moodOf;
//# sourceMappingURL=mood.js.map