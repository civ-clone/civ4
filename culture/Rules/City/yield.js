"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Yields_1 = require("../../../city/Yields");
const BuiltBy_1 = require("../../BuiltBy");
const buildingTable_1 = require("../../../buildings/buildingTable");
/** What a city's buildings make of culture, long after they're any other use: each for whoever built it, and twice as much once it's old. */
const getRules = (game) => [
    new Yield_1.default('civ4-culture:city/yield/buildings', new Effect_1.default((city) => game.cityImprovements
        .getByCity(city)
        .map((building) => {
        var _a, _b, _c, _d, _e;
        const entry = (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry, amount = (_c = (_b = entry === null || entry === void 0 ? void 0 : entry.obsoleteSafeCommerceChanges) === null || _b === void 0 ? void 0 : _b.culture) !== null && _c !== void 0 ? _c : 0, built = game.extension(BuiltBy_1.builtBys).getByBuilding(building), oldAfter = (_d = entry === null || entry === void 0 ? void 0 : entry.commerceChangeDoubleTimes) === null || _d === void 0 ? void 0 : _d.culture;
        if (amount === 0 ||
            (((_e = entry === null || entry === void 0 ? void 0 : entry.commerceChangeOriginalOwners) === null || _e === void 0 ? void 0 : _e.culture) &&
                built !== null &&
                built.player() !== city.player())) {
            return null;
        }
        return new Yields_1.Culture(oldAfter !== undefined &&
            built !== null &&
            game.year.value() - built.year() >= oldAfter
            ? amount * 2
            : amount, building.constructor.name);
    })
        .filter((each) => each !== null))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map