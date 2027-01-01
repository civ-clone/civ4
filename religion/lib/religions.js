"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.influenceOf = exports.citiesWith = exports.hasStateReligion = exports.stateReligionOf = exports.isHolyCity = exports.hasReligion = exports.religionsIn = exports.foundedAs = void 0;
const FoundedReligion_1 = require("@civ-clone/core-religion/FoundedReligion");
const religionTable_1 = require("../religionTable");
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const civics_1 = require("../../civics/lib/civics");
const PlayerReligion_1 = require("../PlayerReligion");
/** `known` once it has been founded, or nothing until then. */
const foundedAs = (known, game) => game.extension(FoundedReligion_1.foundedReligions).byReligion(known.religion);
exports.foundedAs = foundedAs;
/** The religions there are in `city`: it has each or hasn't, however many of its people follow it. */
const religionsIn = (city, game) => game
    .extension(CityPressure_1.cityPressures)
    .forCity(city)
    .map((pressure) => (0, religionTable_1.knownReligion)(pressure.religion().religion()))
    .filter((known) => known !== null);
exports.religionsIn = religionsIn;
/** Whether the religion the tables call `key` is in `city`. */
const hasReligion = (city, key, game) => (0, exports.religionsIn)(city, game).some(({ entry }) => entry.key === key);
exports.hasReligion = hasReligion;
/** Whether `city` is where `known` was founded. */
const isHolyCity = (city, known, game) => { var _a; return !city.destroyed() && ((_a = (0, exports.foundedAs)(known, game)) === null || _a === void 0 ? void 0 : _a.holyCity()) === city; };
exports.isHolyCity = isHolyCity;
/** The religion of `player`'s state: none without a civic that has one, whatever they took up before. */
const stateReligionOf = (player, game) => {
    var _a;
    const religion = (_a = game
        .extension(PlayerReligion_1.playerReligions)
        .getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.religion();
    return religion &&
        (0, civics_1.hasCivic)(player, ({ stateReligion }) => stateReligion, game)
        ? (0, religionTable_1.knownReligion)(religion.religion())
        : null;
};
exports.stateReligionOf = stateReligionOf;
/** Whether `city` has the religion of its player's state, or of `player`'s. */
const hasStateReligion = (city, game, player = city.player()) => {
    const state = (0, exports.stateReligionOf)(player, game);
    return state !== null && (0, exports.religionsIn)(city, game).includes(state);
};
exports.hasStateReligion = hasStateReligion;
/** How many cities `known` is in: `player`'s, or the whole world's. */
const citiesWith = (known, game, player = null) => (player === null
    ? game.cities.filter((city) => !city.destroyed())
    : game.cities.getByPlayer(player)).filter((city) => (0, exports.religionsIn)(city, game).includes(known)).length;
exports.citiesWith = citiesWith;
/** How much `city` does to spread `known` by itself: it's where it was founded, or has its shrine. */
const influenceOf = (city, known, shrines, game) => shrines.reduce((total, { religionChanges }) => { var _a; return total + ((_a = religionChanges === null || religionChanges === void 0 ? void 0 : religionChanges[known.entry.key]) !== null && _a !== void 0 ? _a : 0); }, (0, exports.isHolyCity)(city, known, game) ? 1 : 0);
exports.influenceOf = influenceOf;
//# sourceMappingURL=religions.js.map