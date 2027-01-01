"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Seen_1 = require("@civ-clone/base-unit-seen/Rules/Seen");
const hidden_1 = require("@civ-clone/base-unit-seen/lib/hidden");
const unitTable_1 = require("../../unitTable");
/**
 * Who sees whose units. Nobody sees a spy, or who is aboard a ship. Submarines and stealth ships are each seen only by what
 *  looks for their kind, in port too, and by nobody's having been there first.
 */
const getRules = (game) => [
    // With no effect, they're seen by nobody else at all.
    new Seen_1.default('civ4-unit:unit/seen/secret', new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.invisible) === true; })),
    new Seen_1.default('civ4-unit:unit/seen/aboard', new Criterion_1.default((unit) => game.transports.hasUnit(unit))),
    ...(0, hidden_1.hiddenRules)('civ4-unit:unit/seen/kind', game, {
        hiddenBy: (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.invisibleAs) === undefined ? null : unit; },
        finds: (by, hider) => { var _a, _b; return ((_a = (0, unitTable_1.unitEntry)(by)) === null || _a === void 0 ? void 0 : _a.seesInvisibleAs) === ((_b = (0, unitTable_1.unitEntry)(hider)) === null || _b === void 0 ? void 0 : _b.invisibleAs); },
    }),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=seen.js.map