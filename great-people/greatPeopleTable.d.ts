import { GreatPersonPoints } from '@civ-clone/core-great-person/Yields';
import { SpecialistEntry } from '../tables/specialists';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import { UnitEntry } from '../tables/units';
/** A kind of great person, with what the tables say of them and of one who has settled in a city. */
export interface KnownGreatPerson {
  kind: typeof GreatPerson;
  entry: UnitEntry;
  settled: SpecialistEntry;
}
/** Every kind, in the order the game lists them. */
export declare const greatPeopleTable: KnownGreatPerson[];
/** What a city gathers towards each kind: none for a General, who comes of fighting. */
export declare const pointsTable: [
  known: KnownGreatPerson,
  Points: typeof GreatPersonPoints
][];
/** What the tables say of `unit`, if it's a great person. */
export declare const knownGreatPerson: (
  unit: object
) => KnownGreatPerson | null;
export default greatPeopleTable;
