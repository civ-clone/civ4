import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { partTable, projectTable } from './projectTable';

/** What a city can be asked to carry out. */
export const buildItems = [...projectTable, ...partTable].map(
  ({ item }) => item
);

availableCityBuildItemsRegistryInstance.register(...(buildItems as any[]));
