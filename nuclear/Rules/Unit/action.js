"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const NuclearAttack_1 = require("@civ-clone/base-unit-action-nuclear-attack/NuclearAttack");
const weapons_1 = require("../../lib/weapons");
/** A nuclear weapon is sent from wherever it's kept. */
const getRules = (game) => [
    new Action_1.Action('civ4-nuclear:unit/action/nuclear-attack', Action_1.hasMovesLeft, new Criterion_1.default((unit, to) => (0, weapons_1.mayStrike)(unit, to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new NuclearAttack_1.default(from, to, unit, game.rules))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map