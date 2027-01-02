"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../../city/Yields");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const executives_1 = require("../../lib/executives");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const OpenBranch_1 = require("../../Actions/OpenBranch");
/** An Executive in a city may open a branch of theirs there, if their player can pay for it. */
const getRules = (game) => [
    new Action_1.Action('civ4-corporations:unit/action/open-branch', Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => (0, executives_1.employerOf)(unit) !== null), new Criterion_1.default((unit, to) => {
        const city = game.cities.getByTile(to);
        return (city !== null &&
            (0, executives_1.mayOpen)(unit, city, game) &&
            game.playerTreasuries.getByPlayerAndType(unit.player(), Yields_1.Gold).value() >=
                (0, executives_1.openingCost)(unit.player(), city, (0, executives_1.employerOf)(unit), game));
    }), new Effect_1.default((unit, to, from = unit.tile()) => new OpenBranch_1.OpenBranch(from, to, unit, game.cities.getByTile(to), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map