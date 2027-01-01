import * as classes from './Specialists';
import { SpecialistEntry, specialists } from '../tables/specialists';
import Specialist from '@civ-clone/core-city/Specialist';

/** A kind of specialist, with what the table says of it. */
export interface KnownSpecialist {
  specialist: typeof Specialist;
  entry: SpecialistEntry;
}

const classOf = (key: string): typeof Specialist | undefined =>
  (classes as { [name: string]: typeof Specialist })[
    key === 'Spy' ? 'SpySpecialist' : key
  ];

/** Everything a citizen can be made, in the order the game lists them. Those who settle, and never were citizens, aren't among them yet. */
export const specialistTable: KnownSpecialist[] = specialists
  .filter(({ key }) => classOf(key) !== undefined)
  .map((entry) => ({ specialist: classOf(entry.key)!, entry }));

export default specialistTable;
