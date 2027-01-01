import { Requirement, table } from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import { KnownAdvance, advanceTable } from './advanceTable';

const rows = (
  needed: (known: KnownAdvance) => (typeof Advance)[]
): [typeof Advance, ...(typeof Advance)[]][] =>
  advanceTable
    .map((known): [typeof Advance, ...(typeof Advance)[]] => [
      known.advance,
      ...needed(known),
    ])
    .filter(({ length }) => length > 1);

/**
 * What each advance needs before a player can research it: every one of some, and any one of others. A rule each, made
 *  by `Rules/Research/requirements`.
 */
export const requiresAdvances: Requirement[] = [
  ...table(
    'civ4-science:research/requirements',
    'requires',
    rows(({ needs }) => needs)
  ),
  ...table(
    'civ4-science:research/requirements/any',
    'requires',
    rows(({ needsAny }) => needsAny),
    { mode: 'any' }
  ),
];

export default requiresAdvances;
