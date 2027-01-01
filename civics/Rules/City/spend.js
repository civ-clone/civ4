"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Rush_1 = require("@civ-clone/core-treasury/Rules/Rush");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const Spend_1 = require("@civ-clone/core-treasury/Rules/Spend");
const SpendCost_1 = require("@civ-clone/core-treasury/SpendCost");
const hurry_1 = require("../../lib/hurry");
/** Hurrying what a city builds with gold, under a civic that does so. */
const getRules = (game) => [
    new Spend_1.default('civ4-civics:city/spend/hurry', new Criterion_1.default((cityBuild) => (0, hurry_1.goldToHurry)(cityBuild, game) !== null), new Effect_1.default((cityBuild) => new SpendCost_1.default(Yields_1.Gold, (0, hurry_1.goldToHurry)(cityBuild, game)))),
    // It's paid for, whatever the city turns to before it's done. This is asked just before it's added.
    new Rush_1.default('civ4-civics:city/rush/note', new Effect_1.default((cityBuild) => (0, hurry_1.noteProgress)(cityBuild, game, cityBuild.progress().value() + cityBuild.remaining()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spend.js.map