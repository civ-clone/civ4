import { ReligionEntry } from '../tables/religions';
import Advance from '@civ-clone/core-science/Advance';
import { ReligionType } from '@civ-clone/core-religion/Religion';
/** A religion, with what the tables say of it, and the advance whose first to learn it founds it. */
export interface KnownReligion {
  advance: typeof Advance;
  entry: ReligionEntry;
  religion: ReligionType;
}
/** The world's seven, in the order the game lists them. */
export declare const religionTable: KnownReligion[];
/** What the tables have of `religion`, or nothing for one an add-on brings. */
export declare const knownReligion: (
  religion: ReligionType
) => KnownReligion | null;
/** The religion the tables call `key`. */
export declare const religionCalled: (key: string) => KnownReligion;
export default religionTable;
