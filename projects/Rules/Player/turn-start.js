"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const shareAdvances_1 = require("../../lib/shareAdvances");
/** Whoever has the Internet learns what those they've met since knew already. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-projects:player/turn-start/share', new Effect_1.default(() => (0, shareAdvances_1.shareEverything)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map