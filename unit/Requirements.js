"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.replacedBy = exports.trainingRequirements = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const training_1 = require("./lib/training");
const unitTable_1 = require("./unitTable");
const advanceTable_1 = require("../science/advanceTable");
const resourceTable_1 = require("../resources/resourceTable");
const unitClasses_1 = require("../tables/unitClasses");
const trained = unitTable_1.unitTable.filter(training_1.isTrained), resourceCalled = (key) => resourceTable_1.resourceTable.find(({ entry }) => entry.key === key).resource, needs = (name, targetsOf, options) => trained.flatMap((known) => {
    const targets = targetsOf(known);
    return targets.length === 0
        ? []
        : [
            new Requirement_1.Requirement({
                id: `civ4-unit:city/build/${name}/${known.unit.name}`,
                subject: known.unit,
                relation: 'requires',
                targets,
                ...options,
            }),
        ];
});
/** What a city needs to train each unit. A rule each, made by `base-city-lifecycle`'s `deriveBuildRules`. */
exports.trainingRequirements = [
    ...needs('requires-advances', ({ entry: { prereqTech, techTypes = [] } }) => [...(prereqTech === undefined ? [] : [prereqTech]), ...techTypes].map(advanceTable_1.advanceOf), { range: 'player' }),
    ...needs('requires-resource', ({ entry: { bonusType } }) => bonusType === undefined ? [] : [resourceCalled(bonusType)], { range: 'city' }),
    ...needs('requires-any-resource', ({ entry: { prereqBonuses = [] } }) => prereqBonuses.map(resourceCalled), { mode: 'any', range: 'city' }),
];
/** What each leads to, which only describes: which of them a player has is for `Rules/City/build`. */
exports.replacedBy = (0, Requirement_1.table)('civ4-unit:unit/replaced-by', 'replacedBy', trained
    .filter(({ entry }) => entry.unitClassUpgrades !== undefined)
    .map(({ unit, entry }) => [
    unit,
    ...Object.keys(entry.unitClassUpgrades).flatMap((kind) => {
        var _a;
        const usual = (_a = unitClasses_1.unitClasses.find(({ key }) => key === kind)) === null || _a === void 0 ? void 0 : _a.defaultUnit, known = unitTable_1.unitTable.find(({ entry }) => entry.key === usual);
        return known === undefined ? [] : [known.unit];
    }),
]));
//# sourceMappingURL=Requirements.js.map