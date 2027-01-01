import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { Culture } from '../../../city/Yields';
import { builtBys } from '../../BuiltBy';
import { knownBuilding } from '../../../buildings/buildingTable';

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
          const entry = knownBuilding(building)?.entry,
            amount = entry?.obsoleteSafeCommerceChanges?.culture ?? 0,
            built = game.extension(builtBys).getByBuilding(building),
            oldAfter = entry?.commerceChangeDoubleTimes?.culture;

          if (
            amount === 0 ||
            (entry?.commerceChangeOriginalOwners?.culture &&
              built !== null &&
              built.player() !== city.player())
          ) {
            return null;
          }

          return new Culture(
            oldAfter !== undefined &&
            built !== null &&
            game.year.value() - built.year() >= oldAfter
              ? amount * 2
              : amount,
            building.constructor.name
          );
        })
        .filter((each): each is Yield => each !== null)
    )
  ),
];

export default getRules;
