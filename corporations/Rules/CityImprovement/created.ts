import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { corporationCalled } from '../../corporationTable';
import { foundCorporation } from '../../lib/found';
import { knownBuilding } from '../../../buildings/buildingTable';

const foundedBy = (building: CityImprovement): string | undefined =>
  knownBuilding(building)?.entry.foundsCorporation;

/** A corporation is founded as its headquarters are built. */
export const getRules = (game: Game): Created[] => [
  new Created(
    'civ4-corporations:city-improvement/created/found',
    new Criterion(
      (building: CityImprovement): boolean => foundedBy(building) !== undefined
    ),
    new Effect((building: CityImprovement, city: City): void =>
      foundCorporation(city, corporationCalled(foundedBy(building)!), game)
    )
  ),
];

export default getRules;
