import * as classes from './Units';
import { UnitEntry, units } from '../tables/units';
import Unit from '@civ-clone/core-unit/Unit';

/** A unit, with what the table says of it. */
export interface KnownUnit {
  unit: typeof Unit;
  entry: UnitEntry;
}

// The classes that are called something else here, as games that had them first do.
const named: { [key: string]: string } = {
    GallicWarrior: 'GallicSwordsman',
    GuidedMissile: 'CruiseMissile',
    ICBM: 'Nuclear',
    Immortal: 'Immortals',
    Jaguar: 'JaguarWarrior',
    MobileSAM: 'MobileSam',
    Settler: 'Settlers',
    Swordsman: 'Swordman',
    TacticalNuke: 'TacticalNuclear',
    Worker: 'Workers',
  },
  classOf = (key: string): typeof Unit | undefined =>
    (classes as unknown as { [name: string]: typeof Unit })[named[key] ?? key];

/** Every unit there is a class for, in the order the game lists them. Missionaries, executives and Great People have none yet. */
export const unitTable: KnownUnit[] = units
  .filter(({ key }) => classOf(key) !== undefined)
  .map((entry) => ({ unit: classOf(entry.key)!, entry }));

const known = new Map<Function, KnownUnit>(
  unitTable.map((entry) => [entry.unit, entry])
);

/** `unit` and what the table says of it, or nothing of one that's another game's, or an add-on's. */
export const knownUnit = (unit: Unit | typeof Unit): KnownUnit | null =>
  known.get(typeof unit === 'function' ? unit : unit.constructor) ?? null;

/** What the table says of `unit`, or nothing of one it doesn't have. */
export const unitEntry = (unit: Unit | typeof Unit): UnitEntry | null =>
  knownUnit(unit)?.entry ?? null;
