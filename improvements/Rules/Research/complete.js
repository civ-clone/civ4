"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const advanceTable_1 = require("../../../science/advanceTable");
const currentWorld_1 = require("../../../world/lib/currentWorld");
const forgetYields_1 = require("../../../world/lib/forgetYields");
const improvementTable_1 = require("../../improvementTable");
const resourceTable_1 = require("../../../resources/resourceTable");
// The advances that change what a tile makes: they show a resource, have a farm or a mill make more, or carry water.
const changing = new Set([
    ...resourceTable_1.resourceTable.flatMap(({ revealedBy }) => revealedBy !== null && revealedBy !== void 0 ? revealedBy : []),
    ...improvementTable_1.improvementTable.flatMap(({ entry }) => {
        var _a;
        return ((_a = entry.techYieldChanges) !== null && _a !== void 0 ? _a : []).map(({ prereqTech }) => (0, advanceTable_1.advanceOf)(prereqTech));
    }),
    ...advanceTable_1.advanceTable
        .filter(({ entry }) => entry.irrigation)
        .map(({ advance }) => advance),
]);
/** What tiles make is worked out again once somebody learns what changes it: for everybody, as one's farms may water another's. */
const getRules = (game) => [
    new Complete_1.default('civ4-improvements:research/complete/yields', new Criterion_1.default((research, advance) => changing.has(advance.constructor)), new Effect_1.default(() => {
        var _a, _b;
        return (0, forgetYields_1.forgetYields)(game, ...((_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=complete.js.map