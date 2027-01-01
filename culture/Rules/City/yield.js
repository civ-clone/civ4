"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Yields_1 = require("../../../city/Yields");
const buildingTable_1 = require("../../../buildings/buildingTable");
const age_1 = require("../../lib/age");
/** What a city's buildings make of culture, long after they're any other use: each for whoever built it, and twice as much once it's old. */
const getRules = (game) => [
    new Yield_1.default('civ4-culture:city/yield/buildings', new Effect_1.default((city) => game.cityImprovements
        .getByCity(city)
        .map((building) => {
        var _a, _b, _c;
        const amount = ((_c = (_b = (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.obsoleteSafeCommerceChanges) === null || _b === void 0 ? void 0 : _b.culture) !== null && _c !== void 0 ? _c : 0) * (0, age_1.timesOver)(building, city, game);
        return amount === 0
            ? null
            : new Yields_1.Culture(amount, building.constructor.name);
    })
        .filter((each) => each !== null))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map