"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const barbarians_1 = require("../../lib/barbarians");
const winsOverBarbarians_1 = require("../../lib/winsOverBarbarians");
/** Counts a player's wins over barbarians, the first few of which are made easy. */
const getRules = (game) => [
    new BattleFought_1.default('civ4-unit:unit/battle-fought/wins-over-barbarians', new Criterion_1.default((winner, loser) => (0, barbarians_1.isBarbarianUnit)(loser) && !(0, barbarians_1.isBarbarianUnit)(winner)), new Effect_1.default((winner) => (0, winsOverBarbarians_1.wonOverBarbarians)(winner.player(), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=winsOverBarbarians.js.map