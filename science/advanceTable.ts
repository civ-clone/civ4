import * as classes from './Advances';
import { AdvanceEntry, advances } from '../tables/advances';
import Advance from '@civ-clone/core-science/Advance';

/** An advance of the table, with its class and those of what it needs. */
export interface KnownAdvance {
  advance: typeof Advance;
  cost: number;
  /** Its era, by its place among `eras`. */
  era: number;
  /** Every one of these, and any one of those. */
  needs: (typeof Advance)[];
  needsAny: (typeof Advance)[];
  entry: AdvanceEntry;
}

/** The seven eras, in order. */
export const eras = [
  'Ancient',
  'Classical',
  'Medieval',
  'Renaissance',
  'Industrial',
  'Modern',
  'Future',
] as const;

/** The class of the advance the tables call `key`. */
export const advanceOf = (key: string): typeof Advance => {
  const advance = (classes as { [name: string]: typeof Advance })[
    // The one advance that is another game's too, by another name.
    key === 'FutureTech' ? 'FutureTechnology' : key
  ];

  if (advance === undefined) {
    throw new TypeError(`There is no advance called ${key}.`);
  }

  return advance;
};

/** Every advance, in the order the game lists them. */
export const advanceTable: KnownAdvance[] = advances.map((entry) => ({
  advance: advanceOf(entry.key),
  cost: entry.cost,
  era: eras.indexOf(entry.era as (typeof eras)[number]),
  needs: (entry.andPrereqs ?? []).map(advanceOf),
  needsAny: (entry.orPrereqs ?? []).map(advanceOf),
  entry,
}));

const byAdvance = new Map<typeof Advance, KnownAdvance>(
  advanceTable.map((known) => [known.advance, known])
);

/** What the table has of `advance`, or nothing for one an add-on brings. */
export const knownAdvance = (
  advance: typeof Advance
): KnownAdvance | undefined => byAdvance.get(advance);

export default advanceTable;
