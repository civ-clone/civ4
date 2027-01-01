import * as Religions from '@civ-clone/base-religion-world/Religions';
import { ReligionEntry, religions } from '../tables/religions';
import Advance from '@civ-clone/core-science/Advance';
import { ReligionType } from '@civ-clone/core-religion/Religion';
import { advanceOf } from '../science/advanceTable';

/** A religion, with what the tables say of it, and the advance whose first to learn it founds it. */
export interface KnownReligion {
  advance: typeof Advance;
  entry: ReligionEntry;
  religion: ReligionType;
}

/** The world's seven, in the order the game lists them. */
export const religionTable: KnownReligion[] = religions.map((entry) => ({
  advance: advanceOf(entry.techPrereq),
  entry,
  religion: (Religions as { [name: string]: ReligionType })[entry.key],
}));

const byClass = new Map<ReligionType, KnownReligion>(
    religionTable.map((known) => [known.religion, known])
  ),
  byKey = new Map<string, KnownReligion>(
    religionTable.map((known) => [known.entry.key, known])
  );

/** What the tables have of `religion`, or nothing for one an add-on brings. */
export const knownReligion = (religion: ReligionType): KnownReligion | null =>
  byClass.get(religion) ?? null;

/** The religion the tables call `key`. */
export const religionCalled = (key: string): KnownReligion => {
  const known = byKey.get(key);

  if (known === undefined) {
    throw new TypeError(`There is no religion called ${key}.`);
  }

  return known;
};

export default religionTable;
