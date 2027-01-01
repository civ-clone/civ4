import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatProphetPoints,
  GreatScientistPoints,
  GreatSpyPoints,
} from '@civ-clone/core-great-person/Yields';
import { SpecialistEntry, specialists } from '../tables/specialists';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import { UnitEntry } from '../tables/units';
import { unitTable } from '../unit/unitTable';

/** A kind of great person, with what the tables say of them and of one who has settled in a city. */
export interface KnownGreatPerson {
  kind: typeof GreatPerson;
  entry: UnitEntry;
  settled: SpecialistEntry;
}

/** Every kind, in the order the game lists them. */
export const greatPeopleTable: KnownGreatPerson[] = unitTable
  .filter(({ entry }) => entry.greatPeoples !== undefined)
  .map(({ unit, entry }) => ({
    kind: unit as unknown as typeof GreatPerson,
    entry,
    settled: specialists.find(
      ({ key }) => key === Object.keys(entry.greatPeoples!)[0]
    )!,
  }));

/** What a city gathers towards each kind: none for a General, who comes of fighting. */
export const pointsTable: [
  known: KnownGreatPerson,
  Points: typeof GreatPersonPoints
][] = [
  GreatProphetPoints,
  GreatArtistPoints,
  GreatScientistPoints,
  GreatMerchantPoints,
  GreatEngineerPoints,
  GreatSpyPoints,
].map((Points) => [
  greatPeopleTable.find(({ kind }) => kind === Points.greatPerson)!,
  Points,
]);

/** What the tables say of `unit`, if it's a great person. */
export const knownGreatPerson = (unit: object): KnownGreatPerson | null =>
  greatPeopleTable.find(({ kind }) => kind === unit.constructor) ?? null;

export default greatPeopleTable;
