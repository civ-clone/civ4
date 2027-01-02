"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const sessions_1 = require("../../lib/sessions");
/** The councils sit between turns, before anybody's found to have won by what they decide. */
const getRules = (game) => [
    new End_1.default('civ4-councils:turn/end/sit', new Effect_1.default(() => (0, sessions_1.sit)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map