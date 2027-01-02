"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayRevolt = exports.holdOn = exports.pullOf = void 0;
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const borders_1 = require("./borders");
const redraw_1 = require("./redraw");
const enemies_1 = require("../../diplomacy/lib/enemies");
const battle_1 = require("../../unit/lib/battle");
const canGainCity_1 = require("@civ-clone/core-city/lib/canGainCity");
const CityTemper_1 = require("../CityTemper");
const CultureInCity_1 = require("../CultureInCity");
const CultureOnTile_1 = require("../CultureOnTile");
const defines_1 = require("../../tables/defines");
const era_1 = require("../../science/lib/era");
const religions_1 = require("../../religion/lib/religions");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const cityCulture_1 = require("./cityCulture");
const unitTable_1 = require("../../unit/unitTable");
const guests_1 = require("../../unit/lib/guests");
const sendHome_1 = require("./sendHome");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
const { BASE_REVOLT_FREE_UNITS, BASE_REVOLT_OCCUPATION_TURNS, MAX_HIT_POINTS, NUM_WARNING_REVOLTS, REVOLT_DEFENSE_STATE_RELIGION_MODIFIER, REVOLT_FREE_UNITS_PERCENT, REVOLT_OCCUPATION_TURNS_PERCENT, REVOLT_OFFENSE_STATE_RELIGION_MODIFIER, REVOLT_TEST_PROB, REVOLT_TOTAL_CULTURE_MODIFIER, } = defines_1.defines;
/** The era the world is in: what its civilizations' come to on the whole. */
const worldEra = (game) => {
    const players = game.players.filter((player) => !(0, isBarbarian_1.default)(player) && (0, cityCulture_1.isAlive)(player, game));
    return players.length === 0
        ? 0
        : Math.floor(players.reduce((total, player) => total + (0, era_1.eraIndex)(game.playerResearch.getByPlayer(player)), 0) / players.length);
};
/** How strongly `city`'s people would go over to `player`. */
const pullOf = (city, player, game) => {
    const tiles = game.extension(CultureOnTile_1.cultureOnTiles), theirs = tiles.valueOf(city.tile(), player), ours = tiles.valueOf(city.tile(), city.player()), beside = city
        .tile()
        .getNeighbours()
        .filter((tile) => (0, TileOwner_1.holderOf)(tile) === player).length, strength = 1 + 2 * (0, borders_1.mostPeopleIn)(city, game) + beside * (worldEra(game) + 1);
    // Theirs draws them, if it's here, and their own holds them.
    return [
        Math.trunc((REVOLT_TOTAL_CULTURE_MODIFIER * (theirs - ours + 1)) / (theirs + 1)),
        (0, religions_1.hasStateReligion)(city, game, player)
            ? REVOLT_OFFENSE_STATE_RELIGION_MODIFIER
            : 0,
        (0, religions_1.hasStateReligion)(city, game) ? REVOLT_DEFENSE_STATE_RELIGION_MODIFIER : 0,
    ].reduce((total, modifier) => Math.floor((total * Math.max(0, modifier + 100)) / 100), strength);
};
exports.pullOf = pullOf;
/** And how firmly whoever is in it holds them, twice as much at war. */
const holdOn = (city, player, game) => (1 +
    game.units
        .getByTile(city.tile())
        .reduce((total, unit) => { var _a, _b; return total + ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.cultureGarrison) !== null && _b !== void 0 ? _b : 0); }, 0)) *
    ((0, enemies_1.areEnemies)(city.player(), player, game) ? 2 : 1);
exports.holdOn = holdOn;
/** The best guard that `city` could train. */
const guardOf = (city, game) => {
    var _a, _b;
    return (_b = (_a = game.cityBuilds
        .getByCity(city)
        .available()
        .map((buildItem) => (0, unitTable_1.knownUnit)(buildItem.item()))
        .filter((known) => known !== null)
        .filter(({ entry }) => { var _a; return entry.domain === 'Land' && ((_a = entry.combat) !== null && _a !== void 0 ? _a : 0) > 0; })
        .map(({ entry, unit }) => {
        var _a, _b;
        return ({
            unit,
            worth: ((_a = entry.combat) !== null && _a !== void 0 ? _a : 0) * (100 + ((_b = entry.cityDefense) !== null && _b !== void 0 ? _b : 0)),
        });
    })
        .sort((a, b) => b.worth - a.worth)[0]) === null || _a === void 0 ? void 0 : _a.unit) !== null && _b !== void 0 ? _b : null;
};
/** `city` goes over to `player`, whose people take up arms to hold it. */
const goOver = (city, player, game) => {
    const people = (0, borders_1.mostPeopleIn)(city, game);
    city.capture(player, new Revolt_1.Revolt());
    if (city.destroyed()) {
        return;
    }
    const others = game.units
        .getByTile(city.tile())
        .filter((unit) => unit.player() !== player), isEnemy = (unit) => (0, enemies_1.areEnemies)(unit.player(), player, game);
    others.filter(isEnemy).forEach((unit) => {
        // Nobody knows of a spy.
        if (!unit.destroyed() && !(0, guests_1.isUnseen)(unit)) {
            unit.destroy(player);
        }
    });
    (0, sendHome_1.turnOut)(others.filter((unit) => !isEnemy(unit) && !(0, guests_1.isWelcome)(unit, game)), game);
    const guard = guardOf(city, game);
    if (guard !== null) {
        (0, spawnUnits_1.spawnUnits)(player, city.tile(), Array.from({
            length: BASE_REVOLT_FREE_UNITS +
                Math.floor((people * REVOLT_FREE_UNITS_PERCENT) / 100),
        }, () => guard), game.rules);
    }
};
/**
 * A city whose people feel more of somebody else's culture than their own may rise, unless it's well held. The first time
 *  is a warning, and it's in unrest for a while. The next, it goes over, but never to whoever has held it before. Nobody
 *  has to be warned who's with the barbarians.
 */
const mayRevolt = (city, game) => {
    var _a, _b;
    const owner = city.player(), admired = (0, borders_1.admiredIn)(city, game), here = () => game.units.getByTile(city.tile()).filter((unit) => !unit.destroyed());
    if (admired === null ||
        admired === owner ||
        (0, cityCulture_1.unrestIn)(city, game) > 0 ||
        Math.floor(game.rng() * 100) >= REVOLT_TEST_PROB) {
        return;
    }
    const pull = (0, exports.pullOf)(city, admired, game);
    if (Math.floor(game.rng() * pull) <= (0, exports.holdOn)(city, admired, game) &&
        !(0, isBarbarian_1.default)(owner)) {
        return;
    }
    here().forEach((unit) => {
        if ((0, isBarbarian_1.default)(unit.player())) {
            if (!unit.destroyed()) {
                unit.destroy(admired);
            }
        }
        else if ((0, battle_1.canDefend)(unit)) {
            unit.setDamage(unit.damage() + Math.floor((MAX_HIT_POINTS - unit.damage()) / 2));
        }
    });
    const before = game.extension(CultureInCity_1.cultureInCities).of(city, admired);
    if (((0, isBarbarian_1.default)(owner) ||
        (!(before === null || before === void 0 ? void 0 : before.wasTheirs()) &&
            ((_a = before === null || before === void 0 ? void 0 : before.revolts()) !== null && _a !== void 0 ? _a : 0) >= NUM_WARNING_REVOLTS)) &&
        (0, canGainCity_1.canGainCity)(city, admired, game.rules)) {
        goOver(city, admired, game);
        return;
    }
    game
        .extension(CultureInCity_1.cultureInCities)
        .forPlayer(city, admired)
        .setRevolts(((_b = before === null || before === void 0 ? void 0 : before.revolts()) !== null && _b !== void 0 ? _b : 0) + 1);
    game
        .extension(CityTemper_1.cityTempers)
        .forCity(city)
        .setUnrest(BASE_REVOLT_OCCUPATION_TURNS +
        Math.floor((pull * REVOLT_OCCUPATION_TURNS_PERCENT) / 100));
    (0, redraw_1.redraw)(game);
    game.engine.emit('city:unrest', city, admired);
};
exports.mayRevolt = mayRevolt;
exports.default = exports.mayRevolt;
//# sourceMappingURL=revolt.js.map