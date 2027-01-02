"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.batter = exports.cityDefence = void 0;
const CityTemper_1 = require("../CityTemper");
const cultureLevels_1 = require("../../tables/cultureLevels");
const cityCulture_1 = require("./cityCulture");
const buildings_1 = require("../../buildings/lib/buildings");
/**
 * What `city` itself would add to whoever defends it with nothing worn down, in percent: its walls or its culture, whichever
 *  is the more, and what wonders add to all its player's. Guns take no notice of `walls`.
 */
const wholeDefence = (city, walls, game) => {
    var _a;
    return Math.max((_a = cultureLevels_1.cultureLevels[(0, cityCulture_1.levelOf)(city, game)].cityDefenseModifier) !== null && _a !== void 0 ? _a : 0, walls
        ? (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.defense) !== null && _a !== void 0 ? _a : 0); }, 0)
        : 0) +
        (0, buildings_1.workingFor)(city.player(), game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.allCityDefense) !== null && _a !== void 0 ? _a : 0); }, 0);
};
/** What `city` itself adds to whoever defends it, in percent, as worn down as it is. In unrest it's no help. */
const cityDefence = (city, walls, game) => {
    var _a, _b;
    return (0, cityCulture_1.unrestIn)(city, game) > 0
        ? 0
        : Math.floor((wholeDefence(city, walls, game) *
            (100 -
                ((_b = (_a = game.extension(CityTemper_1.cityTempers).getByCity(city)) === null || _a === void 0 ? void 0 : _a.battered()) !== null && _b !== void 0 ? _b : 0))) /
            100);
};
exports.cityDefence = cityDefence;
/** Wears `city`'s defences down by `amount` of what they'd add, less what its walls save of that unless the shells go over them. */
const batter = (city, amount, overWalls, game) => {
    const whole = wholeDefence(city, true, game), saved = overWalls
        ? 0
        : (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.bombardDefense) !== null && _a !== void 0 ? _a : 0); }, 0);
    if (whole > 0) {
        game
            .extension(CityTemper_1.cityTempers)
            .forCity(city)
            .batter(Math.floor((100 * Math.floor((amount * Math.max(0, 100 - saved)) / 100)) / whole));
    }
};
exports.batter = batter;
exports.default = exports.cityDefence;
//# sourceMappingURL=defence.js.map