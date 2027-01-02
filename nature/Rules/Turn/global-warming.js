"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const globalWarming_1 = require("../../lib/globalWarming");
/** The world warms as a turn ends, by what its cities and its wars have done to it. */
const getRules = (game) => [
    new End_1.default('civ4-nature:turn/end/global-warming', new Effect_1.default(() => (0, globalWarming_1.warm)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=global-warming.js.map