import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { builtBys } from '../../BuiltBy';
import { knownBuilding } from '../../../buildings/buildingTable';

/** Who built what makes culture, and when, is kept for as long as it stands. */
export const getRules = (
  game: Pick<Game, 'extension' | 'year'>
): (Created | Destroyed)[] => [
  new Created(
    'civ4-culture:city-improvement/created/built-by',
    new Criterion(
      (building: CityImprovement): boolean =>
        knownBuilding(building)?.entry.obsoleteSafeCommerceChanges !== undefined
    ),
    new Effect((building: CityImprovement, city: City): void =>
      game
        .extension(builtBys)
        .record(building, city.player(), game.year.value())
    )
  ),
  new Destroyed(
    'civ4-culture:city-improvement/destroyed/built-by',
    new Effect((building: CityImprovement): void =>
      game.extension(builtBys).forget(building)
    )
  ),
];

export default getRules;
