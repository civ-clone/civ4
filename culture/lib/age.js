"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.timesOver = void 0;
const BuiltBy_1 = require("../BuiltBy");
const buildingTable_1 = require("../../buildings/buildingTable");
/**
 * How many times over `building` gives `city` what it does of culture: twice once it's old, and not at all if it's only
 *  for whoever built it.
 */
const timesOver = (building, city, game) => {
    var _a, _b, _c;
    const entry = (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry, built = game.extension(BuiltBy_1.builtBys).getByBuilding(building), oldAfter = (_b = entry === null || entry === void 0 ? void 0 : entry.commerceChangeDoubleTimes) === null || _b === void 0 ? void 0 : _b.culture;
    if (((_c = entry === null || entry === void 0 ? void 0 : entry.commerceChangeOriginalOwners) === null || _c === void 0 ? void 0 : _c.culture) &&
        built !== null &&
        built.player() !== city.player()) {
        return 0;
    }
    return oldAfter !== undefined &&
        built !== null &&
        game.year.value() - built.year() >= oldAfter
        ? 2
        : 1;
};
exports.timesOver = timesOver;
exports.default = exports.timesOver;
//# sourceMappingURL=age.js.map