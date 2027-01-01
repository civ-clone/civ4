"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const found_1 = require("../../lib/found");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const religionTable_1 = require("../../religionTable");
/** The first in the world to learn what a religion comes of founds it. */
const getRules = (game) => religionTable_1.religionTable.map((known) => new Complete_1.default(`civ4-religion:research/complete/found/${known.entry.key}`, new Criterion_1.default((research, advance) => advance instanceof known.advance &&
    !(0, isBarbarian_1.default)(research.player()) &&
    !game.playerResearch.some((other) => other !== research && other.completed(known.advance))), new Effect_1.default((research) => {
    (0, found_1.foundReligion)(research.player(), known, game);
})));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=complete.js.map