import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { isTrained } from './lib/training';
import { unitTable } from './unitTable';

/** What a city can be asked to train. Not, until there are projects, what needs the Manhattan Project. */
export const buildItems = unitTable
  .filter((known) => isTrained(known) && known.entry.nukeRange === undefined)
  .map(({ unit }) => unit);

availableCityBuildItemsRegistryInstance.register(...(buildItems as any[]));
