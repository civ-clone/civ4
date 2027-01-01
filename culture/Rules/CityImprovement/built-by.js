"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city-improvement/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const BuiltBy_1 = require("../../BuiltBy");
const buildingTable_1 = require("../../../buildings/buildingTable");
/** Who built what makes culture, and when, is kept for as long as it stands. */
const getRules = (game) => [
    new Created_1.default('civ4-culture:city-improvement/created/built-by', new Criterion_1.default((building) => { var _a; return ((_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.obsoleteSafeCommerceChanges) !== undefined; }), new Effect_1.default((building, city) => game
        .extension(BuiltBy_1.builtBys)
        .record(building, city.player(), game.year.value()))),
    new Destroyed_1.default('civ4-culture:city-improvement/destroyed/built-by', new Effect_1.default((building) => game.extension(BuiltBy_1.builtBys).forget(building))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built-by.js.map