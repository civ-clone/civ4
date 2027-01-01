import { specialBuildings } from '../tables/specialBuildings';
import * as classes from './Buildings';
import { BuildingClassEntry, buildingClasses } from '../tables/buildingClasses';
import { BuildingEntry, buildings } from '../tables/buildings';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';

/** A building or wonder, with what the tables say of it. */
export interface KnownBuilding {
  building: typeof CityImprovement;
  entry: BuildingEntry;
  /** What it's a version of: every civilization has one of each class, and a few have one that's their own. */
  kind: BuildingClassEntry;
  /** Whether the world, or each civilization, can have only one. */
  limit: 'world' | 'nation' | null;
}

// The classes that are called something else here, as games that had them first do.
const named: { [key: string]: string } = {
    Harbor: 'Harbour',
    Market: 'Marketplace',
    PublicTransportation: 'MassTransit',
    Walls: 'CityWalls',
  },
  classOf = (key: string): typeof CityImprovement =>
    (classes as unknown as { [name: string]: typeof CityImprovement })[
      named[key] ?? key.replace(/^The(?=[A-Z])/, '')
    ];

/** A Temple is a Temple whoever's it is: what goes for all of its sort goes for `entry` too. */
const withItsSort = (entry: BuildingEntry): BuildingEntry => {
  const sort = specialBuildings.find(
    ({ key }) => key === entry.specialBuildingType
  );

  return sort === undefined
    ? entry
    : {
        ...entry,
        ...(sort.techPrereq === undefined
          ? {}
          : { techTypes: [...(entry.techTypes ?? []), sort.techPrereq] }),
        ...(sort.obsoleteTech === undefined
          ? {}
          : { obsoleteTech: sort.obsoleteTech }),
        ...(sort.productionTraits === undefined
          ? {}
          : {
              productionTraits: {
                ...entry.productionTraits,
                ...sort.productionTraits,
              },
            }),
      };
};

/** Every building and wonder, in the order the game lists them. */
export const buildingTable: KnownBuilding[] = buildings.map((row) => {
  const entry = withItsSort(row),
    kind = buildingClasses.find(({ key }) => key === entry.buildingClass)!;

  return {
    building: classOf(entry.key),
    entry,
    kind,
    limit:
      kind.maxGlobalInstances !== undefined
        ? 'world'
        : kind.maxPlayerInstances !== undefined
        ? 'nation'
        : null,
  };
});

const byClass = new Map<Function, KnownBuilding>(
    buildingTable.map((known) => [known.building, known])
  ),
  byKey = new Map<string, KnownBuilding>(
    buildingTable.map((known) => [known.entry.key, known])
  );

/** What the tables have of `building`, or nothing for one an add-on brings. */
export const knownBuilding = (
  building: CityImprovement | typeof CityImprovement
): KnownBuilding | null =>
  byClass.get(
    typeof building === 'function' ? building : building.constructor
  ) ?? null;

/** The building the tables call `key`. */
export const buildingCalled = (key: string): KnownBuilding => {
  const known = byKey.get(key);

  if (known === undefined) {
    throw new TypeError(`There is no building called ${key}.`);
  }

  return known;
};

/** What most civilizations build of the class the tables call `key`. */
export const usualOf = (key: string): KnownBuilding =>
  buildingCalled(
    buildingClasses.find((kind) => kind.key === key)!.defaultBuilding
  );

export default buildingTable;
