"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.availableRequirements = void 0;
const improvementTable_1 = require("./improvementTable");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const advanceTable_1 = require("../science/advanceTable");
/** The advance that each improvement and road a player can build needs. A rule each, made by `Rules/TileImprovement/available`. */
exports.availableRequirements = [
    ...improvementTable_1.improvementTable,
    ...improvementTable_1.routeTable,
].flatMap(({ build, improvement }) => (build === null || build === void 0 ? void 0 : build.prereqTech) === undefined
    ? []
    : [
        new Requirement_1.Requirement({
            id: `civ4-improvements:tile-improvement/available/${build.key}`,
            subject: improvement,
            relation: 'requires',
            targets: [(0, advanceTable_1.advanceOf)(build.prereqTech)],
        }),
    ]);
exports.default = exports.availableRequirements;
//# sourceMappingURL=Requirements.js.map