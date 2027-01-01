import { BuildingClassEntry } from '../tables/buildingClasses';
import { BuildingEntry } from '../tables/buildings';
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
/** Every building and wonder, in the order the game lists them. */
export declare const buildingTable: KnownBuilding[];
/** What the tables have of `building`, or nothing for one an add-on brings. */
export declare const knownBuilding: (
  building: CityImprovement | typeof CityImprovement
) => KnownBuilding | null;
/** The building the tables call `key`. */
export declare const buildingCalled: (key: string) => KnownBuilding;
/** What most civilizations build of the class the tables call `key`. */
export declare const usualOf: (key: string) => KnownBuilding;
export default buildingTable;
