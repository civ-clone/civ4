"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const projectTable_1 = require("../../projectTable");
const BuildCostModifier_1 = require("@civ-clone/core-city-build/Rules/BuildCostModifier");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const computersPay_1 = require("../../../difficulty/computersPay");
/** What each costs: as the table has it, and what the level gives a computer player off that. */
const getRules = (game) => [
    ...(0, BuildCost_1.buildCosts)([...projectTable_1.projectTable, ...projectTable_1.partTable].map(({ item, entry }) => [
        item,
        entry.cost,
    ]), 'civ4-projects:city/build-cost'),
    new BuildCostModifier_1.default('civ4-projects:city/build-cost/computer-player', new Criterion_1.default((buildItem, city) => city !== null && (0, projectTable_1.knownProject)(buildItem.item()) !== null), new Effect_1.default((buildItem, city, cost) => (0, computersPay_1.computersPay)(city.player(), cost, ({ aiCreatePercent, aiWorldCreatePercent }) => (0, projectTable_1.knownProject)(buildItem.item()).entry
        .maxGlobalInstances !== undefined
        ? aiWorldCreatePercent
        : aiCreatePercent, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-cost.js.map