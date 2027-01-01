"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRequirements = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const buildingTable_1 = require("./buildingTable");
const advanceTable_1 = require("../science/advanceTable");
/**
 * What each building needs of the city that builds it, and what it's built until. A rule each, made by
 *  `base-city-lifecycle`'s `deriveBuildRules`. Another civilization's version of a building needed does as well, as it's
 *  a kind of it.
 */
exports.buildRequirements = buildingTable_1.buildingTable.flatMap(({ building, entry }) => {
    var _a, _b;
    const requirement = (name, relation, targets, range) => targets.length === 0
        ? []
        : [
            new Requirement_1.Requirement({
                id: `civ4-buildings:city/build/${name}/${building.name}`,
                subject: building,
                relation,
                targets,
                range,
            }),
        ], advances = [entry.prereqTech, ...((_a = entry.techTypes) !== null && _a !== void 0 ? _a : [])].filter((key) => key !== undefined);
    return [
        ...requirement('requires-advances', 'requires', advances.map(advanceTable_1.advanceOf), 'player'),
        ...requirement('requires-buildings', 'requires', Object.keys((_b = entry.buildingClassNeededs) !== null && _b !== void 0 ? _b : {}).map((key) => (0, buildingTable_1.usualOf)(key).building), 'city'),
        ...requirement('obsolete', 'obsoletedBy', entry.obsoleteTech === undefined ? [] : [(0, advanceTable_1.advanceOf)(entry.obsoleteTech)], 'player'),
    ];
});
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map