"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const spies_1 = require("../../lib/spies");
const CarryOutMission_1 = require("../../Actions/CarryOutMission");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Infiltrate_1 = require("../../Actions/Infiltrate");
/** What a spy, or a Great Spy, can do on somebody else's land. */
const getRules = (game) => [
    new Action_1.Action('civ4-espionage:unit/action/carry-out-mission', Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default(spies_1.isSpy), new Criterion_1.default((unit) => (0, spies_1.offersFor)(unit, game).length > 0), new Effect_1.default((unit, to, from = unit.tile()) => new CarryOutMission_1.CarryOutMission(from, to, unit, (0, spies_1.offersFor)(unit, game), game))),
    new Action_1.Action('civ4-espionage:unit/action/infiltrate', Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => (0, spies_1.infiltrationOf)(unit, game) > 0), new Effect_1.default((unit, to, from = unit.tile()) => new Infiltrate_1.Infiltrate(from, to, unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map