import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { found } from '../../lib/sessions';
import { knownBuilding } from '../../../buildings/buildingTable';

const councilOf = (building: CityImprovement): string | undefined =>
  knownBuilding(building)?.entry.diploVoteType;

/** A council is founded as the building it meets in is, whatever its builder believes by the time it first sits. */
export const getRules = (game: Game): Created[] => [
  new Created(
    'civ4-councils:city-improvement/created/found',
    new Criterion(
      (building: CityImprovement): boolean => councilOf(building) !== undefined
    ),
    new Effect((building: CityImprovement, city: City): void => {
      found(councilOf(building)!, city, game);
    })
  ),
];

export default getRules;
