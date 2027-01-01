"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const training_1 = require("../../lib/training");
const unitTable_1 = require("../../unitTable");
const BuildCostModifier_1 = require("@civ-clone/core-city-build/Rules/BuildCostModifier");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
/** What each unit costs: as the table has it, and what the level gives a computer player off that. */
const getRules = (game) => {
    const knownItem = (buildItem) => (0, unitTable_1.knownUnit)(buildItem.item());
    return [
        ...(0, BuildCost_1.buildCosts)(unitTable_1.unitTable
            .filter(training_1.isTrained)
            .map((known) => [
            known.unit,
            (0, training_1.trainingCost)(known, null, game),
        ]), 'civ4-unit:city/build-cost'),
        new BuildCostModifier_1.default('civ4-unit:city/build-cost/computer-player', new Criterion_1.default((buildItem, city) => city !== null && knownItem(buildItem) !== null), new Effect_1.default((buildItem, city) => (0, training_1.trainingCost)(knownItem(buildItem), city.player(), game))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-cost.js.map