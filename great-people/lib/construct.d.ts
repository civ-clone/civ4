import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** What `unit` could put up in `city`, which is its player's, were it there. */
export declare const buildable: (
  unit: Unit,
  city: City,
  game: Pick<Game, 'rules'>
) => (typeof CityImprovement)[];
/** What `unit` could put up in the city it's in, if that's its player's. */
export declare const buildingsFor: (
  unit: Unit,
  game: Pick<Game, 'cities' | 'rules'>
) => (typeof CityImprovement)[];
/** `unit` puts up `building`, and is used up by it. */
export declare const construct: (
  unit: Unit,
  building: typeof CityImprovement,
  game: Pick<Game, 'cities' | 'engine' | 'rules'>
) => boolean;
