"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requiresAdvances = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const advanceTable_1 = require("./advanceTable");
const rows = (needed) => advanceTable_1.advanceTable
    .map((known) => [
    known.advance,
    ...needed(known),
])
    .filter(({ length }) => length > 1);
/**
 * What each advance needs before a player can research it: every one of some, and any one of others. A rule each, made
 *  by `Rules/Research/requirements`.
 */
exports.requiresAdvances = [
    ...(0, Requirement_1.table)('civ4-science:research/requirements', 'requires', rows(({ needs }) => needs)),
    ...(0, Requirement_1.table)('civ4-science:research/requirements/any', 'requires', rows(({ needsAny }) => needsAny), { mode: 'any' }),
];
exports.default = exports.requiresAdvances;
//# sourceMappingURL=Requirements.js.map