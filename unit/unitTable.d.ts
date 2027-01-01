import { UnitEntry } from '../tables/units';
import Unit from '@civ-clone/core-unit/Unit';
/** A unit, with what the table says of it. */
export interface KnownUnit {
  unit: typeof Unit;
  entry: UnitEntry;
}
/** Every unit there is a class for, in the order the game lists them. Missionaries, executives and Great People have none yet. */
export declare const unitTable: KnownUnit[];
/** `unit` and what the table says of it, or nothing of one that's another game's, or an add-on's. */
export declare const knownUnit: (unit: Unit | typeof Unit) => KnownUnit | null;
/** What the table says of `unit`, or nothing of one it doesn't have. */
export declare const unitEntry: (unit: Unit | typeof Unit) => UnitEntry | null;
