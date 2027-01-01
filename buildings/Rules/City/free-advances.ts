import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { costOf } from '../../../science/lib/costOf';
import { knownBuilding } from '../../buildingTable';
import { learnFree } from '@civ-clone/base-science-free-advance/freeAdvance';
import { settle } from '../../../happiness/lib/settle';

/** What there is at once of a building that stands: advances for nothing, and work for those it brings. */
export const getRules = (game: Game): Created[] => [
  new Created(
    'civ4-buildings:city-improvement/created/free-advances',
    new Low(),
    new Criterion(
      (building: CityImprovement): boolean =>
        knownBuilding(building)?.entry.freeTechs !== undefined
    ),
    new Effect((building: CityImprovement, city: City): void =>
      learnFree(
        game,
        game.playerResearch.getByPlayer(city.player()),
        costOf,
        { count: knownBuilding(building)!.entry.freeTechs }
      )
    )
  ),
  new Created(
    'civ4-buildings:city-improvement/created/free-specialists',
    new Low(),
    new Criterion((building: CityImprovement): boolean => {
      const entry = knownBuilding(building)?.entry;

      return (
        entry?.areaFreeSpecialist !== undefined ||
        entry?.improvementFreeSpecialists !== undefined
      );
    }),
    new Effect((building: CityImprovement, city: City): void =>
      game.cities
        .getByPlayer(city.player())
        .forEach((each) => settle(each, game))
    )
  ),
];

export default getRules;
