"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const corporationTable_1 = require("../../corporationTable");
const found_1 = require("../../lib/found");
const buildingTable_1 = require("../../../buildings/buildingTable");
const foundedBy = (building) => { var _a; return (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.foundsCorporation; };
/** A corporation is founded as its headquarters are built. */
const getRules = (game) => [
    new Created_1.default('civ4-corporations:city-improvement/created/found', new Criterion_1.default((building) => foundedBy(building) !== undefined), new Effect_1.default((building, city) => (0, found_1.foundCorporation)(city, (0, corporationTable_1.corporationCalled)(foundedBy(building)), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map