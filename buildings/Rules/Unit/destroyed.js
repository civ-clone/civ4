"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const ever_1 = require("../../lib/ever");
/** Wonders that want a veteran want only that there has been one. */
const getRules = (game) => [
    new Destroyed_1.default('civ4-buildings:unit/destroyed/note-level', 
    // Before what it had learnt is forgotten.
    new High_1.default(), new Effect_1.default((unit) => (0, ever_1.noteLevel)(unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map