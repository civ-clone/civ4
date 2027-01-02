"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.internetScore = void 0;
const shareAdvances_1 = require("../../projects/lib/shareAdvances");
/** What each advance the Internet would bring at once is worth, and being told of all those to come. */
const AN_ADVANCE = 1.5, THOSE_TO_COME = 2;
/** How much good the Internet would do `player`: more, the more others know that they don't. Ours. */
const internetScore = (player, game) => THOSE_TO_COME + AN_ADVANCE * (0, shareAdvances_1.wouldLearn)(player, game).length;
exports.internetScore = internetScore;
exports.default = exports.internetScore;
//# sourceMappingURL=internetWorth.js.map