"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const stillness_1 = require("../../lib/stillness");
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const moves_1 = require("../../lib/moves");
/** A unit digs in a little more each turn it does nothing, whether or not it was told to. */
const getRules = (game) => [
    new Created_1.default('civ4-unit:unit/created/still', new Effect_1.default((unit) => (0, stillness_1.stillSince)(unit, game.turn.value(), game))),
    new Moved_1.default('civ4-unit:unit/moved/still', 
    // Digging in is no move, though it's told of as one.
    new Criterion_1.default((unit, action) => (0, moves_1.isExertion)(action)), 
    // Not before the turn after this one begins.
    new Effect_1.default((unit) => (0, stillness_1.stillSince)(unit, game.turn.value() + 1, game))),
    new Destroyed_1.default('civ4-unit:unit/destroyed/still', new Effect_1.default((unit) => (0, stillness_1.forgetStillness)(unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=stillness.js.map