import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import { costOf } from '../../../science/lib/costOf';
import { knownBuilding } from '../../buildingTable';
import { learnFree } from '@civ-clone/base-science-free-advance/freeAdvance';
import { settle } from '../../../happiness/lib/settle';

const settleAll = (player: Player, game: Game): void =>
  game.cities
    .getByPlayer(player)
    .filter((each) => !each.destroyed())
    .forEach((each) => settle(each, game));

/** What there is at once of a building that stands: advances for nothing, and work for those it brings. */
export const getRules = (game: Game): (Captured | Created | Destroyed)[] => [
  // Whoever worked for nothing by a wonder there no longer does.
  new Captured(
    'civ4-buildings:city/captured/free-specialists',
    new Low(),
    new Effect((city: City, by: Player, from: Player): void =>
      settleAll(from, game)
    )
  ),
  new Destroyed(
    'civ4-buildings:city/destroyed/free-specialists',
    new Low(),
    new Effect((city: City): void => settleAll(city.player(), game))
  ),
  new Created(
    'civ4-buildings:city-improvement/created/free-advances',
    new Low(),
    new Criterion(
      (building: CityImprovement): boolean =>
        knownBuilding(building)?.entry.freeTechs !== undefined
    ),
    new Effect((building: CityImprovement, city: City): void =>
      learnFree(game, game.playerResearch.getByPlayer(city.player()), costOf, {
        count: knownBuilding(building)!.entry.freeTechs,
      })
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
      settleAll(city.player(), game)
    )
  ),
];

export default getRules;
