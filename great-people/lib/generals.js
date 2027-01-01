"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnOfBattle = exports.birthplaceFor = exports.generalPoints = void 0;
const greatGenerals_1 = require("@civ-clone/base-great-general/greatGenerals");
const Yields_1 = require("../../city/Yields");
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const Yields_2 = require("../../world/Yields");
const defines_1 = require("../../tables/defines");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const traits_1 = require("../../civilizations/lib/traits");
const buildings_1 = require("../../buildings/lib/buildings");
/** What `learnt` in a battle at `tile` is worth towards `player`'s next Great General: more for some leaders, and twice as much on
 *  their own land, or more by a wonder. */
const generalPoints = (player, learnt, tile, game) => Math.floor((learnt *
    (100 +
        (0, traits_1.traitTotal)(player, ({ greatGeneralRateModifier }) => greatGeneralRateModifier) +
        ((0, TileOwner_1.holderOf)(tile) === player
            ? (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.domesticGreatGeneralRateModifier) !== null && _a !== void 0 ? _a : 0); }, defines_1.defines.COMBAT_EXPERIENCE_IN_BORDERS_PERCENT)
            : 0))) /
    100);
exports.generalPoints = generalPoints;
/** Where `player`'s next Great General is born: by chance, but likelier the more people a city has, and the more it makes. */
const birthplaceFor = (player, game) => {
    const cities = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed()), worth = cities.map((city) => {
        const yields = city.yields(), size = game.cityGrowth.getByCity(city).size();
        return [
            // Before anybody's eaten.
            (0, reduceYields_1.reduceYield)(yields, Yields_1.Food) +
                size * defines_1.defines.FOOD_CONSUMPTION_PER_POPULATION,
            (0, reduceYields_1.reduceYield)(yields, Yields_2.Production),
            (0, reduceYields_1.reduceYield)(yields, Yields_1.Trade),
            size,
        ];
    }), 
    // First of them all is 1.
    rank = (index, by) => 1 +
        worth.filter((each, other) => each[by] > worth[index][by] ||
            (each[by] === worth[index][by] && other < index)).length;
    return cities.reduce((best, city, index) => {
        const value = 4 * Math.floor(game.rng() * cities.length) +
            worth[index].reduce((total, _, by) => total + rank(index, by), 0);
        return value < best[1] ? [city, value] : best;
    }, [null, Infinity])[0];
};
exports.birthplaceFor = birthplaceFor;
/** `player` has learnt that much from a battle against somebody of `against`'s at `tile`, of which Great Generals come. */
const learnOfBattle = (player, against, learnt, tile, game) => {
    var _a, _b;
    if ((0, isBarbarian_1.isBarbarian)(player) || (0, isBarbarian_1.isBarbarian)(against)) {
        return;
    }
    const points = (0, exports.generalPoints)(player, learnt, tile, game), born = (0, greatGenerals_1.greatGeneralPointsOf)(player, game) + points >=
        (0, greatPeople_1.thresholdOf)(player, Kinds_1.GreatGeneral, game);
    (0, greatGenerals_1.earnGreatGeneralPoints)(player, points, 'battle', born ? (_b = (_a = (0, exports.birthplaceFor)(player, game)) === null || _a === void 0 ? void 0 : _a.tile()) !== null && _b !== void 0 ? _b : null : null, game, { here: false });
};
exports.learnOfBattle = learnOfBattle;
//# sourceMappingURL=generals.js.map