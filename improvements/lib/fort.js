"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCityTo = exports.builtDefence = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../improvementTable");
// What `player`'s units have the use of on `tile`: what's on their own land, or nobody's.
const improvementFor = (tile, player, { tileImprovements }) => {
    var _a, _b;
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder !== null && holder !== player
        ? null
        : (_b = (_a = tileImprovements
            .getByTile(tile)
            .map(improvementTable_1.knownImprovement)
            .find((known) => known !== null)) === null || _a === void 0 ? void 0 : _a.entry) !== null && _b !== void 0 ? _b : null;
};
/** What `tile`'s improvement gives `player`'s units defending it, in percent. */
const builtDefence = (tile, player, game) => { var _a, _b; return (_b = (_a = improvementFor(tile, player, game)) === null || _a === void 0 ? void 0 : _a.defenseModifier) !== null && _b !== void 0 ? _b : 0; };
exports.builtDefence = builtDefence;
/** Whether `tile` has a city, or a Fort, which is as good as one to `player`'s units. */
const isCityTo = (tile, player, game) => {
    var _a;
    return game.cities.getByTile(tile) !== null ||
        ((_a = improvementFor(tile, player, game)) === null || _a === void 0 ? void 0 : _a.actsAsCity) === true;
};
exports.isCityTo = isCityTo;
//# sourceMappingURL=fort.js.map