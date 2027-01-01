"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moodOf = void 0;
const TradeRates_1 = require("../../trade-rate/TradeRates");
const traits_1 = require("../../civilizations/lib/traits");
const bonuses_1 = require("../../tables/bonuses");
const anger_1 = require("../../culture/lib/anger");
const defines_1 = require("../../tables/defines");
const improvementTable_1 = require("../../improvements/improvementTable");
const level_1 = require("../../difficulty/level");
const resources_1 = require("../../network/lib/resources");
const unitTable_1 = require("../../unit/unitTable");
const buildings_1 = require("../../buildings/lib/buildings");
const causes_1 = require("../../city/lib/causes");
/** What makes `city`'s people unhappy in proportion to how many they are: in thousandths of them. */
const angerOf = (city, game) => {
    const isGuarded = game.units
        .getByTile(city.tile())
        .some((unit) => { var _a; return unit.player() === city.player() && ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militaryHappiness); });
    return [
        // One each, and a little over, which only tells in a city of hundreds.
        [defines_1.defines.PERCENT_ANGER_DIVISOR + 1, 'people'],
        ...(isGuarded
            ? []
            : [[defines_1.defines.NO_MILITARY_PERCENT_ANGER, 'no-garrison']]),
        [(0, anger_1.cultureAnger)(city, game), 'foreign-culture'],
    ];
};
/**
 * What makes `city` happy, or unhappy where it's below nothing. What its people are unhappy about by how many they are
 *  comes to a whole number once it's all added up.
 */
const moodOf = (city, game) => {
    const size = game.cityGrowth.getByCity(city).size(), player = city.player(), working = (0, buildings_1.workingIn)(city, game), resources = (0, resources_1.resourcesOf)(city, game), culture = game.playerTradeRates.getByPlayer(player).get(TradeRates_1.Culture).value(), here = game.landMasses.getByTile(city.tile()), anger = angerOf(city, game), angryUpTo = (count) => Math.floor(((0, causes_1.added)(anger.slice(0, count)) * size) / defines_1.defines.PERCENT_ANGER_DIVISOR), causes = [
        ...anger.map(([, source], index) => [
            angryUpTo(index) - angryUpTo(index + 1),
            source,
        ]),
        [(0, level_1.levelOf)(player, game.difficulty, game.clients).happyBonus, 'difficulty'],
        ...(0, traits_1.fromTraits)(player, ({ happiness }) => happiness).map(([source, amount]) => [amount, source]),
        ...(0, causes_1.learnt)(player, 'happiness', game),
        ...bonuses_1.bonuses
            .filter(({ key }) => resources.has(key))
            .map(({ happiness, key }) => [happiness !== null && happiness !== void 0 ? happiness : 0, key]),
        ...working.flatMap(({ building, entry }) => {
            var _a, _b, _c, _d;
            return [
                [
                    ((_a = entry.happiness) !== null && _a !== void 0 ? _a : 0) +
                        (0, traits_1.byTrait)(player, entry.happinessTraits).reduce((total, [, amount]) => total + amount, 0) +
                        Math.floor((((_c = (_b = entry.commerceHappinesses) === null || _b === void 0 ? void 0 : _b.culture) !== null && _c !== void 0 ? _c : 0) * culture) / 100),
                    building.name,
                ],
                ...Object.entries((_d = entry.bonusHappinessChanges) !== null && _d !== void 0 ? _d : {})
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