import { buildingTable } from './buildingTable';
import { projects } from '../tables/projects';
import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';

/**
 * What a city can be asked to build. Not what comes of a great person or a religion's founding, which costs nothing and
 *  isn't built; nor, until the Manhattan Project can be carried out, what needs it.
 */
export const buildItems = buildingTable
  .filter(
    ({ entry }) =>
      entry.cost > 0 &&
      // Nobody has anything to ask of whoever has the Apostolic Palace yet.
      !entry.stateReligion &&
      !projects.some(
        ({ everyoneSpecialBuilding }) =>
          everyoneSpecialBuilding !== undefined &&
          everyoneSpecialBuilding === entry.specialBuildingType
      )
  )
  .map(({ building }) => building);

availableCityBuildItemsRegistryInstance.register(...buildItems);
