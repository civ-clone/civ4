import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
/**
 * How many times over `building` gives `city` what it does of culture: twice once it's old, and not at all if it's only
 *  for whoever built it.
 */
export declare const timesOver: (
  building: CityImprovement,
  city: City,
  game: Pick<Game, 'extension' | 'year'>
) => 0 | 1 | 2;
export default timesOver;
