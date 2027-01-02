import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { isTrained } from './lib/training';
import { unitTable } from './unitTable';

/** What a city can be asked to train. */
export const buildItems = unitTable.filter(isTrained).map(({ unit }) => unit);

availableCityBuildItemsRegistryInstance.register(...(buildItems as any[]));
