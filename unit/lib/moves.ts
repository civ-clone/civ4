import { Pillage } from '@civ-clone/library-unit/Actions';
import Action from '@civ-clone/core-unit/Action';
import Unit from '@civ-clone/core-unit/Unit';

/** Fewer moves than this are none, only what sums of fractions leave over. The least a unit can have left is a thirtieth. */
export const SPENT = 0.01;

/** The fewest that orders are given with (core-unit's `hasMovesLeft`), and what a step by rail costs. */
export const LEAST = 0.1;

/**
 * Leaves `unit` with `moves`, or with enough for an order if it has any: whatever's left is enough for one more step,
 *  and a step never costs more than there is, so it comes to the same.
 */
export const leaveWith = (unit: Unit, moves: number): void => {
  const left = moves < SPENT ? 0 : Math.max(LEAST, moves);

  unit.moves().set(left);
  unit.setActive(left > 0);
};

/** Whether `action` is one that a unit isn't resting, or still, in the turn of: to go anywhere, or to pillage. */
export const isExertion = (action: Action): boolean =>
  action.from() !== action.to() || action instanceof Pillage;
