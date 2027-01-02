"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const shareAdvances_1 = require("../../lib/shareAdvances");
/** Whoever has the Internet learns what somebody has just learnt, once enough have. After what it brings them for being first. */
const getRules = (game) => [
    new Complete_1.default('civ4-projects:research/complete/share', new Priorities_1.Low(), new Effect_1.default((research, advance) => (0, shareAdvances_1.shareAdvance)(advance.sourceClass(), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=complete.js.map