import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { Culture } from '../../../city/Yields';
import { knownBuilding } from '../../../buildings/buildingTable';
import { timesOver } from '../../lib/age';

/** What a city's buildings make of culture, long after they're any other use: each for whoever built it, and twice as much once it's old. */
export const getRules = (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'year'>
): YieldRule[] => [
  new YieldRule(
    'civ4-culture:city/yield/buildings',
    new Effect((city: City): Yield[] =>
      game.cityImprovements
        .getByCity(city)
        .map((building): Yield | null => {
          const amount =
            (knownBuilding(building)?.entry.obsoleteSafeCommerceChanges
              ?.culture ?? 0) * timesOver(building, city, game);

          return amount === 0
            ? null
            : new Culture(amount, building.constructor.name);
        })
        .filter((each): each is Yield => each !== null)
    )
  ),
];

export default getRules;
