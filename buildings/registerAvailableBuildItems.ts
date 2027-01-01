import { buildingTable } from './buildingTable';
import { projects } from '../tables/projects';
import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';

/**
 * What a city can be asked to build. Not what comes of a great person or a religion's founding, which costs nothing and
 *  isn't built; nor, until there are religions and projects, what needs one of those.
 */
export const buildItems = buildingTable
  .filter(
    ({ entry }) =>
      entry.cost > 0 &&
      entry.prereqReligion === undefined &&
      entry.religionType === undefined &&
      !entry.stateReligion &&
      !projects.some(
        ({ everyoneSpecialBuilding }) =>
          everyoneSpecialBuilding !== undefined &&
          everyoneSpecialBuilding === entry.specialBuildingType
      )
  )
  .map(({ building }) => building);

availableCityBuildItemsRegistryInstance.register(...buildItems);
