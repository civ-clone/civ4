import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { builtBys } from '../BuiltBy';
import { knownBuilding } from '../../buildings/buildingTable';

/**
 * How many times over `building` gives `city` what it does of culture: twice once it's old, and not at all if it's only
 *  for whoever built it.
 */
export const timesOver = (
  building: CityImprovement,
  city: City,
  game: Pick<Game, 'extension' | 'year'>
): 0 | 1 | 2 => {
  const entry = knownBuilding(building)?.entry,
    built = game.extension(builtBys).getByBuilding(building),
    oldAfter = entry?.commerceChangeDoubleTimes?.culture;

  if (
    entry?.commerceChangeOriginalOwners?.culture &&
    built !== null &&
    built.player() !== city.player()
  ) {
    return 0;
  }

  return oldAfter !== undefined &&
    built !== null &&
    game.year.value() - built.year() >= oldAfter
    ? 2
    : 1;
};

export default timesOver;
