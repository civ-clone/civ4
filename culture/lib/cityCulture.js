"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nextLevelAt = exports.levelOf = exports.levelFor = exports.unrestIn = exports.shareOf = exports.mostCulturedIn = exports.cultureOf = exports.losing = exports.isAlive = void 0;
const CityTemper_1 = require("../CityTemper");
const CultureInCity_1 = require("../CultureInCity");
const cultureLevels_1 = require("../../tables/cultureLevels");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
/** Whether there's anything left of `player`: culture of those who are gone is nobody's. */
const isAlive = (player, { cities, units }) => cities.getByPlayer(player).some((city) => !city.destroyed()) ||
    units.getByPlayer(player).length > 0;
exports.isAlive = isAlive;
/** Who each city is being taken from, while it is: theirs still counts there, even if it's the last they had. */
exports.losing = new WeakMap();
/** Whose culture `city`'s store has: still its last owner's while it's being taken. */
const keeperOf = (city, game) => { var _a, _b; return (_b = (_a = game.extension(CityTemper_1.cityTempers).getByCity(city)) === null || _a === void 0 ? void 0 : _a.culturedBy()) !== null && _b !== void 0 ? _b : city.player(); };
/** How much culture `player` has gathered in `city`: its owner, unless it's said. */
const cultureOf = (city, game, player = city.player()) => {
    var _a, _b, _c, _d;
    return player === keeperOf(city, game)
        ? (_b = (_a = game.extension(CultureStore_1.cultureStores).getByCity(city)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0
        : (_d = (_c = game.extension(CultureInCity_1.cultureInCities).of(city, player)) === null || _c === void 0 ? void 0 : _c.culture()) !== null && _d !== void 0 ? _d : 0;
};
exports.cultureOf = cultureOf;
/** Everybody with any culture in `city`, its owner first, and how much. */
const culturesIn = (city, game) => {
    const keeper = keeperOf(city, game);
    return [
        keeper,
        ...game
            .extension(CultureInCity_1.cultureInCities)
            .getByCity(city)
            .map((entry) => entry.player())
            .filter((player) => player !== keeper &&
            (player === exports.losing.get(city) || (0, exports.isAlive)(player, game))),
    ]
        .map((player) => [player, (0, exports.cultureOf)(city, game, player)])
        .filter(([, culture]) => culture > 0);
};
/** Who has gathered the most in `city`, or nobody if there's none. */
const mostCulturedIn = (city, game) => culturesIn(city, game).reduce((best, each) => (each[1] > best[1] ? each : best), [null, 0])[0];
exports.mostCulturedIn = mostCulturedIn;
/** How much of `city`'s culture is `player`'s, in percent. */
const shareOf = (city, player, game) => {
    const total = culturesIn(city, game).reduce((sum, [, culture]) => sum + culture, 0);
    return total === 0
        ? 0
        : Math.floor(((0, exports.cultureOf)(city, game, player) * 100) / total);
};
exports.shareOf = shareOf;
/** How many more turns `city` won't do as it's told. */
const unrestIn = (city, game) => { var _a, _b; return (_b = (_a = game.extension(CityTemper_1.cityTempers).getByCity(city)) === null || _a === void 0 ? void 0 : _a.unrest()) !== null && _b !== void 0 ? _b : 0; };
exports.unrestIn = unrestIn;
// Ours are games at the usual speed.
const thresholds = cultureLevels_1.cultureLevels.map(({ speedThresholds }) => { var _a; return (_a = speedThresholds === null || speedThresholds === void 0 ? void 0 : speedThresholds.Normal) !== null && _a !== void 0 ? _a : 0; });
/** What a city gathers is counted to the hundredth, which adding it up may be a hair short of. */
const counted = (culture) => Math.round(culture * 100) / 100;
/** How far `culture`, to the hundredth, takes a city, by its place among `cultureLevels`. */
const levelFor = (culture) => thresholds.reduce((level, threshold, index) => counted(culture) >= threshold ? index : level, 0);
exports.levelFor = levelFor;
/**
 * What a city's culture has come to, by its place among `cultureLevels`, which is how far its borders reach. While it's in
 *  unrest it's nothing.
 */
const levelOf = (city, game) => (0, exports.unrestIn)(city, game) > 0 ? 0 : (0, exports.levelFor)((0, exports.cultureOf)(city, game));
exports.levelOf = levelOf;
/** What `city` needs for its borders to grow again, or nothing if they never will. */
const nextLevelAt = (city, game) => {
    var _a;
    return (_a = thresholds.find((threshold) => threshold > counted((0, exports.cultureOf)(city, game)))) !== null && _a !== void 0 ? _a : null;
};
exports.nextLevelAt = nextLevelAt;
//# sourceMappingURL=cityCulture.js.map