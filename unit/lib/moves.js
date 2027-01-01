"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leaveWith = exports.LEAST = exports.SPENT = void 0;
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
//# sourceMappingURL=moves.js.map