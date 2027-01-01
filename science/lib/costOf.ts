import { CostOf } from '@civ-clone/base-science-free-advance/freeAdvance';
import { knownAdvance } from '../advanceTable';

/** What an advance costs, before anything else tells: nothing, for one that isn't the original's. */
export const costOf: CostOf = (advance) =>
  knownAdvance(advance)?.entry.cost ?? 0;

export default costOf;
