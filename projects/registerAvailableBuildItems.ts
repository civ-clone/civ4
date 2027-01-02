import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { partTable, projectTable } from './projectTable';

/**
 * What a city can be asked to carry out. Not, until there are nuclear weapons, what lets everybody have them or guards
 *  against them.
 */
export const buildItems = [
  ...projectTable.filter(
    ({ entry }) => !entry.allowsNukes && entry.nukeInterception === undefined
  ),
  ...partTable,
].map(({ item }) => item);

availableCityBuildItemsRegistryInstance.register(...(buildItems as any[]));
