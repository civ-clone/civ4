"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const cost_1 = require("../../lib/cost");
const Cost_1 = require("@civ-clone/core-science/Rules/Cost");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const getRules = (context) => [
    new Cost_1.default('civ4-science:research/cost', new Effect_1.default((advance, playerResearch) => (0, cost_1.researchCost)(advance, playerResearch, context))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map