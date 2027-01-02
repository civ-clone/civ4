"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const sessions_1 = require("../../lib/sessions");
const buildingTable_1 = require("../../../buildings/buildingTable");
const councilOf = (building) => { var _a; return (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.diploVoteType; };
/** A council is founded as the building it meets in is, whatever its builder believes by the time it first sits. */
const getRules = (game) => [
    new Created_1.default('civ4-councils:city-improvement/created/found', new Criterion_1.default((building) => councilOf(building) !== undefined), new Effect_1.default((building, city) => {
        (0, sessions_1.found)(councilOf(building), city, game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map