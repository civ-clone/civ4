import { buildingTable } from './buildingTable';
import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';

/**
 * What a city can be asked to build. Not what comes of a great person or a religion's founding, which costs nothing and
 *  isn't built.
 */
export const buildItems = buildingTable
  .filter(
    ({ entry }) =>
      entry.cost > 0 &&
      // Nobody has anything to ask of whoever has the Apostolic Palace yet.
      !entry.stateReligion
  )
  .map(({ building }) => building);

availableCityBuildItemsRegistryInstance.register(...buildItems);
