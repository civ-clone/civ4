import { AdvanceEntry } from '../tables/advances';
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
export declare const eras: readonly [
  'Ancient',
  'Classical',
  'Medieval',
  'Renaissance',
  'Industrial',
  'Modern',
  'Future'
];
/** The class of the advance the tables call `key`. */
export declare const advanceOf: (key: string) => typeof Advance;
/** Every advance, in the order the game lists them. */
export declare const advanceTable: KnownAdvance[];
/** What the table has of `advance`, or nothing for one an add-on brings. */
export declare const knownAdvance: (
  advance: typeof Advance
) => KnownAdvance | undefined;
export default advanceTable;
