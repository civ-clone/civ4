"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const costOf_1 = require("../../../science/lib/costOf");
const buildingTable_1 = require("../../buildingTable");
const freeAdvance_1 = require("@civ-clone/base-science-free-advance/freeAdvance");
const settle_1 = require("../../../happiness/lib/settle");
/** What there is at once of a building that stands: advances for nothing, and work for those it brings. */
const getRules = (game) => [
    new Created_1.default('civ4-buildings:city-improvement/created/free-advances', new Priorities_1.Low(), new Criterion_1.default((building) => { var _a; return ((_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.freeTechs) !== undefined; }), new Effect_1.default((building, city) => (0, freeAdvance_1.learnFree)(game, game.playerResearch.getByPlayer(city.player()), costOf_1.costOf, {
        count: (0, buildingTable_1.knownBuilding)(building).entry.freeTechs,
    }))),
    new Created_1.default('civ4-buildings:city-improvement/created/free-specialists', new Priorities_1.Low(), new Criterion_1.default((building) => {
        var _a;
        const entry = (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry;
        return ((entry === null || entry === void 0 ? void 0 : entry.areaFreeSpecialist) !== undefined ||
            (entry === null || entry === void 0 ? void 0 : entry.improvementFreeSpecialists) !== undefined);
    }), new Effect_1.default((building, city) => game.cities
        .getByPlayer(city.player())
        .forEach((each) => (0, settle_1.settle)(each, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=free-advances.js.map