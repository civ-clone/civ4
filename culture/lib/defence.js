"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityDefence = void 0;
const cultureLevels_1 = require("../../tables/cultureLevels");
const cityCulture_1 = require("./cityCulture");
const buildings_1 = require("../../buildings/lib/buildings");
/**
 * What `city` itself adds to whoever defends it, in percent: its walls or its culture, whichever is the more, and what
 *  wonders add to all its player's. Guns take no notice of `walls`. In unrest it's no help.
 */
const cityDefence = (city, walls, game) => {
    var _a;
    return (0, cityCulture_1.unrestIn)(city, game) > 0
        ? 0
        : Math.max((_a = cultureLevels_1.cultureLevels[(0, cityCulture_1.levelOf)(city, game)].cityDefenseModifier) !== null && _a !== void 0 ? _a : 0, walls
            ? (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.defense) !== null && _a !== void 0 ? _a : 0); }, 0)
            : 0) +
            (0, buildings_1.workingFor)(city.player(), game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.allCityDefense) !== null && _a !== void 0 ? _a : 0); }, 0);
};
exports.cityDefence = cityDefence;
exports.default = exports.cityDefence;
//# sourceMappingURL=defence.js.map