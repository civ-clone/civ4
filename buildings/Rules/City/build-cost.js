"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const buildingTable_1 = require("../../buildingTable");
const BuildCostModifier_1 = require("@civ-clone/core-city-build/Rules/BuildCostModifier");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const computersPay_1 = require("../../../difficulty/computersPay");
/** What each building costs: as the table has it, and what the level gives a computer player off that. */
const getRules = (game) => {
    const knownItem = (buildItem) => (0, buildingTable_1.knownBuilding)(buildItem.item());
    return [
        ...(0, BuildCost_1.buildCosts)(buildingTable_1.buildingTable
            .filter(({ entry }) => entry.cost > 0)
            .map(({ building, entry }) => [
            building,
            entry.cost,
        ]), 'civ4-buildings:city/build-cost'),
        new BuildCostModifier_1.default('civ4-buildings:city/build-cost/computer-player', new Criterion_1.default((buildItem, city) => city !== null && knownItem(buildItem) !== null), new Effect_1.default((buildItem, city, cost) => (0, computersPay_1.computersPay)(city.player(), cost, ({ aiConstructPercent, aiWorldConstructPercent }) => knownItem(buildItem).limit === 'world'
            ? aiWorldConstructPercent
            : aiConstructPercent, game))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-cost.js.map