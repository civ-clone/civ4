"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foundForgotten = exports.foundReligion = void 0;
const religionTable_1 = require("../religionTable");
const religions_1 = require("./religions");
const FoundedReligion_1 = require("@civ-clone/core-religion/FoundedReligion");
const buildings_1 = require("../../buildings/lib/buildings");
const defines_1 = require("../../tables/defines");
const spread_1 = require("./spread");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
const training_1 = require("../../unit/lib/training");
/** Where `player` would found one: somewhere large, that has no other yet, and seldom the capital. */
const holyCityFor = (player, game) => game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .reduce((best, city) => {
    const worth = Math.max(1, Math.floor(Math.floor((10 +
        game.cityGrowth.getByCity(city).size() +
        Math.floor(game.rng() * defines_1.defines.FOUND_RELIGION_CITY_RAND)) /
        ((0, religions_1.religionsIn)(city, game).length + 1)) /
        ((0, buildings_1.buildingsIn)(city, game).some(({ entry }) => entry.capital)
            ? 8
            : 1)));
    return worth > best.worth ? { city, worth } : best;
}, { city: null, worth: 0 }).city;
/**
 * `player` founds `known`, and with `award` has the Missionaries that come with the later ones. Nothing comes of it while
 *  they've no city to found it in, or if it has been founded already.
 */
const foundReligion = (player, known, game, award = true) => {
    var _a, _b;
    const city = (0, religions_1.foundedAs)(known, game) === null ? holyCityFor(player, game) : null;
    if (city === null) {
        return null;
    }
    const registry = game.extension(FoundedReligion_1.foundedReligions), founded = new FoundedReligion_1.FoundedReligion(known.religion, player, city, game.turn.value(), registry);
    registry.register(founded);
    game.engine.emit('religion:founded', founded);
    (0, spread_1.giveReligion)(city, known, game);
    const missionary = award
        ? (_a = (0, training_1.unitFor)(player, known.entry.freeUnitClass)) === null || _a === void 0 ? void 0 : _a.unit
        : undefined;
    if (missionary !== undefined) {
        (0, spawnUnits_1.spawnUnits)(player, city.tile(), Array.from({ length: (_b = known.entry.freeUnits) !== null && _b !== void 0 ? _b : 0 }, () => missionary), game.rules);
    }
    return founded;
};
exports.foundReligion = foundReligion;
/**
 * Once the game is under way, what nobody has founded though somebody has long known how is founded by whoever of them has
 *  the fewest religions about.
 */
const foundForgotten = (game) => {
    if (game.turn.value() <= 5) {
        return;
    }
    religionTable_1.religionTable
        .filter((known) => (0, religions_1.foundedAs)(known, game) === null)
        .forEach((known) => {
        const [best] = game.players
            .filter((player) => !(0, isBarbarian_1.default)(player) &&
            game.playerResearch.getByPlayer(player).completed(known.advance) &&
            game.cities.getByPlayer(player).some((city) => !city.destroyed()))
            .map((player) => ({
            player,
            worth: religionTable_1.religionTable.reduce((total, each) => total + (0, religions_1.citiesWith)(each, game, player) * 20, 0) + Math.floor(game.rng() * 10),
        }))
            .sort((a, b) => a.worth - b.worth);
        if (best !== undefined) {
            (0, exports.foundReligion)(best.player, known, game, false);
        }
    });
};
exports.foundForgotten = foundForgotten;
//# sourceMappingURL=found.js.map