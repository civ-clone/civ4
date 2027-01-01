"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isExertion = exports.leaveWith = exports.LEAST = exports.SPENT = void 0;
const Actions_1 = require("@civ-clone/library-unit/Actions");
/** Fewer moves than this are none, only what sums of fractions leave over. The least a unit can have left is a thirtieth. */
exports.SPENT = 0.01;
/** The fewest that orders are given with (core-unit's `hasMovesLeft`), and what a step by rail costs. */
exports.LEAST = 0.1;
/**
 * Leaves `unit` with `moves`, or with enough for an order if it has any: whatever's left is enough for one more step,
 *  and a step never costs more than there is, so it comes to the same.
 */
const leaveWith = (unit, moves) => {
    const left = moves < exports.SPENT ? 0 : Math.max(exports.LEAST, moves);
    unit.moves().set(left);
    unit.setActive(left > 0);
};
exports.leaveWith = leaveWith;
/** Whether `action` is one that a unit isn't resting, or still, in the turn of: to go anywhere, or to pillage. */
const isExertion = (action) => action.from() !== action.to() || action instanceof Actions_1.Pillage;
exports.isExertion = isExertion;
//# sourceMappingURL=moves.js.map