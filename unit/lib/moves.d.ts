import Unit from '@civ-clone/core-unit/Unit';
/** Fewer moves than this are none, only what sums of fractions leave over. The least a unit can have left is a thirtieth. */
export declare const SPENT = 0.01;
/** The fewest that orders are given with (core-unit's `hasMovesLeft`), and what a step by rail costs. */
export declare const LEAST = 0.1;
/**
 * Leaves `unit` with `moves`, or with enough for an order if it has any: whatever's left is enough for one more step,
 *  and a step never costs more than there is, so it comes to the same.
 */
export declare const leaveWith: (unit: Unit, moves: number) => void;
